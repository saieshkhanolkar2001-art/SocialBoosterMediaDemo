from typing import List
from langchain.tools import tool


@tool
def calculate_growth_rate(old_value: float, new_value: float) -> str:
    """Calculate growth rate between two values"""
    if old_value == 0:
        return "Cannot calculate growth rate (baseline is zero)"
    
    growth = ((new_value - old_value) / old_value) * 100
    
    if growth > 0:
        return f"{growth:.2f}% growth"
    elif growth < 0:
        return f"{abs(growth):.2f}% decline"
    else:
        return "0% (no change)"


@tool
def compare_metrics(assets_data: str) -> str:
    """Compare metrics across multiple assets"""
    return f"Comparison analysis: {assets_data}"


@tool
def calculate_average(values: List[float]) -> str:
    """Calculate average of numerical values"""
    if not values:
        return "No values provided to calculate average"
    
    avg = sum(values) / len(values)
    return f"Average: {avg:.2f} (calculated from {len(values)} values)"


@tool
def calculate_total(values: List[float]) -> str:
    """Calculate sum of values"""
    if not values:
        return "No values provided to calculate total"
    
    total = sum(values)
    return f"Total: {total:.2f} (sum of {len(values)} values)"


@tool
def identify_top_performers(assets_data: str, metric: str, top_n: int = 3) -> str:
    """Identify top N performing assets by metric"""
    return f"Top {top_n} performers by {metric}: {assets_data}"


@tool
def calculate_percentage_change(old_value: float, new_value: float) -> str:
    """Calculate percentage change between values"""
    if old_value == 0:
        return "Cannot calculate percentage change (baseline is zero)"
    
    change = ((new_value - old_value) / old_value) * 100
    sign = "+" if change > 0 else ""
    
    return f"{sign}{change:.2f}% change (from {old_value} to {new_value})"


calculation_tools = [
    calculate_growth_rate,
    compare_metrics,
    calculate_average,
    calculate_total,
    identify_top_performers,
    calculate_percentage_change,
]
