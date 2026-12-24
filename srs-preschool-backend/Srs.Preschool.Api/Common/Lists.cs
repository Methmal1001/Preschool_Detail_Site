using System.Linq.Expressions;
using System.Reflection;
using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;
using Srs.Preschool.Api.Models;

namespace Srs.Preschool.Api.Common;

/// <summary>Search, filters, sorting and pages for any table, using the names the website knows.</summary>
public static class Lists
{
    private sealed class Box<TValue> { public TValue Value = default!; }

    private static PropertyInfo Property<T>(string name) =>
        typeof(T).GetProperties().FirstOrDefault(p => Json.Camel(p.Name) == name && p.GetCustomAttribute<JsonIgnoreAttribute>() is null && (p.PropertyType == typeof(string) || p.PropertyType.IsValueType))
        ?? throw new ApiException($"This list has no field called “{name}”.");

    /// <summary>A value as a query parameter, so the database can reuse its plan.</summary>
    private static Expression Parameter(Type type, object? value)
    {
        var box = Activator.CreateInstance(typeof(Box<>).MakeGenericType(type))!;
        box.GetType().GetField("Value")!.SetValue(box, value);
        return Expression.Field(Expression.Constant(box), "Value");
    }

    private static object? Read(PropertyInfo property, string text)
    {
        var type = Nullable.GetUnderlyingType(property.PropertyType) ?? property.PropertyType;
        try
        {
            if (type == typeof(string)) return text;
            if (type == typeof(bool)) return bool.Parse(text);
            if (type == typeof(DateOnly)) return DateOnly.ParseExact(text, "yyyy-MM-dd");
            if (type == typeof(int)) { var number = int.Parse(text); return number == 0 && property.PropertyType == typeof(int?) ? null : number; }
        }
        catch (FormatException) { }
        catch (OverflowException) { }
        throw new ApiException($"“{text}” cannot be used to filter this list.");
    }

    public static IQueryable<T> Filter<T>(this IQueryable<T> rows, string name, IEnumerable<string> values) where T : BaseEntity
    {
        var row = Expression.Parameter(typeof(T));
        if (name is "from" or "before")
        {
            var date = Property<T>("date");
            var limit = Parameter(date.PropertyType, Read(date, values.First()));
            var left = Expression.Property(row, date);
            return rows.Where(Expression.Lambda<Func<T, bool>>(name == "from" ? Expression.GreaterThanOrEqual(left, limit) : Expression.LessThan(left, limit), row));
        }
        var property = Property<T>(name);
        var any = values.Select(value => (Expression)Expression.Equal(Expression.Property(row, property), Parameter(property.PropertyType, Read(property, value)))).Aggregate(Expression.OrElse);
        return rows.Where(Expression.Lambda<Func<T, bool>>(any, row));
    }

    public static IQueryable<T> Search<T>(this IQueryable<T> rows, string? term, string[] fields) where T : BaseEntity
    {
        if (string.IsNullOrWhiteSpace(term) || fields.Length == 0) return rows;
        var row = Expression.Parameter(typeof(T));
        var text = Parameter(typeof(string), term.Trim());
        var contains = typeof(string).GetMethod(nameof(string.Contains), [typeof(string)])!;
        var any = fields.Select(field => (Expression)Expression.Call(Expression.Property(row, field), contains, text)).Aggregate(Expression.OrElse);
        return rows.Where(Expression.Lambda<Func<T, bool>>(any, row));
    }

    public static IQueryable<T> Sort<T>(this IQueryable<T> rows, string sort) where T : BaseEntity
    {
        var descending = sort.StartsWith('-');
        var row = Expression.Parameter(typeof(T));
        var key = Expression.Property(row, Property<T>(sort.TrimStart('-')));
        var call = Expression.Call(typeof(Queryable), descending ? nameof(Queryable.OrderByDescending) : nameof(Queryable.OrderBy), [typeof(T), key.Type], rows.Expression, Expression.Quote(Expression.Lambda(key, row)));
        var ordered = (IOrderedQueryable<T>)rows.Provider.CreateQuery<T>(call);
        return descending ? ordered.ThenByDescending(item => item.Id) : ordered.ThenBy(item => item.Id);
    }

    public static async Task<object> Page<T>(this IQueryable<T> rows, int page, int pageSize)
    {
        pageSize = Math.Clamp(pageSize, 1, 1000);
        var total = await rows.CountAsync();
        var totalPages = Math.Max(1, (int)Math.Ceiling(total / (double)pageSize));
        page = Math.Clamp(page, 1, totalPages);
        return new { items = await rows.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync(), total, page, pageSize, totalPages };
    }
}
