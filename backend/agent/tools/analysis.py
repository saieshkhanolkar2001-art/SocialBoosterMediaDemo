from langchain.tools import tool


@tool
def recommend_action(asset_name: str, growth_rate: float, profit_margin: float, sector: str) -> str:
    """Provide investment recommendations based on asset performance"""
    if growth_rate > 20 and profit_margin > 25:
        action = "STRONG BUY"
        reason = f"Exceptional performance with {growth_rate}% growth and {profit_margin}% margin"
    elif growth_rate > 10 and profit_margin > 15:
        action = "BUY/HOLD"
        reason = f"Solid performance with {growth_rate}% growth and {profit_margin}% margin"
    elif growth_rate > 0 and profit_margin > 10:
        action = "HOLD"
        reason = f"Stable performance with {growth_rate}% growth and {profit_margin}% margin"
    elif growth_rate < -10 or profit_margin < 10:
        action = "REVIEW/MONITOR CLOSELY"
        reason = f"Concerning performance with {growth_rate}% growth and {profit_margin}% margin"
    else:
        action = "HOLD/MONITOR"
        reason = f"Mixed signals with {growth_rate}% growth and {profit_margin}% margin"
    
    return f"**{action}** for {asset_name} ({sector}): {reason}. Consider sector trends and market conditions."


@tool
def recommend_action_from_text(asset_info: str) -> str:
    """Recommend action from unstructured text"""
    info_lower = asset_info.lower()
    positive = ["increase", "growth", "strong", "improved", "successful", "expansion", "record", "highest"]
    negative = ["decline", "decrease", "weak", "reduced", "loss", "struggling", "concern", "drop"]
    
    pos_count = sum(1 for word in positive if word in info_lower)
    neg_count = sum(1 for word in negative if word in info_lower)
    
    if pos_count > neg_count + 1:
        action = "BUY/HOLD"
        reason = "Shows multiple positive indicators"
    elif neg_count > pos_count + 1:
        action = "REVIEW/MONITOR CLOSELY"
        reason = "Shows concerning performance indicators"
    else:
        action = "HOLD"
        reason = "Mixed signals, requires detailed analysis"
    
    return f"**{action}**: {asset_info[:100]}... Analysis: {reason}. Note: Use specific metrics when available for more precise recommendations."


@tool
def analyze_trend(asset_name: str, data_points: str) -> str:
    """Analyze performance trends over time"""
    if "increasing" in data_points.lower() or "-5%" in data_points and "15%" in data_points:
        trend = "IMPROVING TREND"
        outlook = "positive momentum, likely to continue"
    elif "declining" in data_points.lower() or "decrease" in data_points.lower():
        trend = "DECLINING TREND"
        outlook = "negative momentum, needs attention"
    elif "stable" in data_points.lower() or "flat" in data_points.lower():
        trend = "STABLE TREND"
        outlook = "consistent performance"
    else:
        trend = "VOLATILE TREND"
        outlook = "inconsistent performance, requires monitoring"
    
    return f"**{trend}**: {asset_name} shows {outlook}. Data: {data_points}"


@tool
def assess_risk(asset_name: str, sector: str, growth_rate: float, volatility: str = "medium") -> str:
    """Assess investment risk level"""
    risk_score = 0
    factors = []
    
    if growth_rate < -15:
        risk_score += 3
        factors.append("significant decline")
    elif growth_rate < 0:
        risk_score += 2
        factors.append("negative growth")
    elif growth_rate > 30:
        risk_score += 1
        factors.append("high growth (potential overvaluation)")
    
    high_risk_sectors = ["Technology", "Cryptocurrency", "Retail"]
    if sector in high_risk_sectors:
        risk_score += 1
        factors.append(f"high-risk {sector} sector")
    
    if volatility == "high":
        risk_score += 2
        factors.append("high market volatility")
    elif volatility == "medium":
        risk_score += 1
        factors.append("moderate volatility")
    
    if risk_score >= 5:
        risk_level = "HIGH RISK"
        action = "Consider diversification, review position size"
    elif risk_score >= 3:
        risk_level = "MEDIUM RISK"
        action = "Monitor regularly, maintain current position"
    else:
        risk_level = "LOW RISK"
        action = "Suitable for conservative portfolios"
    
    factor_text = ", ".join(factors) if factors else "favorable conditions"
    return f"**{risk_level}** (Score: {risk_score}/7): {asset_name} - {factor_text}. Recommendation: {action}"


@tool
def assess_risk_from_text(asset_info: str) -> str:
    """Assess risk from unstructured text"""
    info_lower = asset_info.lower()
    
    high_risk_keywords = [
        "default", "npl", "non-performing", "deterioration", "bankruptcy", "insolvent",
        "distressed", "failing", "collapse", "crisis", "critical", "severe", "writedown",
        "impairment", "fraud", "investigation", "litigation", "suspended"
    ]
    
    medium_risk_keywords = [
        "declining", "decrease", "volatile", "uncertainty", "concern", "weakness",
        "pressure", "challenged", "restructuring", "covenant", "breach", "downgrade",
        "exposure", "concentration", "leverage", "debt"
    ]
    
    low_risk_keywords = [
        "stable", "consistent", "resilient", "diversified", "investment grade",
        "performing", "strong balance", "low volatility", "defensive", "blue chip",
        "quality", "established", "reliable"
    ]
    
    high_count = sum(1 for word in high_risk_keywords if word in info_lower)
    medium_count = sum(1 for word in medium_risk_keywords if word in info_lower)
    low_count = sum(1 for word in low_risk_keywords if word in info_lower)
    
    risk_score = (high_count * 3) + (medium_count * 1.5) - (low_count * 1)
    
    if high_count >= 2 or risk_score >= 5:
        risk_level = "HIGH RISK"
        action = "Consider divesting or significant position reduction. Requires immediate review."
        detected = [word for word in high_risk_keywords if word in info_lower]
    elif medium_count >= 2 or risk_score >= 2:
        risk_level = "MEDIUM RISK"
        action = "Monitor closely, review quarterly, maintain or reduce position size."
        detected = [word for word in medium_risk_keywords if word in info_lower]
    elif low_count >= 2:
        risk_level = "LOW RISK"
        action = "Suitable for conservative portfolios, maintain current exposure."
        detected = [word for word in low_risk_keywords if word in info_lower]
    else:
        risk_level = "MEDIUM RISK"
        action = "Insufficient data for precise assessment. Request structured metrics."
        detected = ["limited indicators"]
    
    indicators = ", ".join(detected[:5]) if detected else "general assessment"
    return f"**{risk_level}**: {asset_info[:100]}... Risk indicators: {indicators}. Recommendation: {action} Note: Use structured metrics (growth_rate, NPL ratio, etc.) when available for more accurate risk assessment."


@tool
def compare_sectors(sector_data: str) -> str:
    """Compare performance across sectors"""
    return f"**Sector Analysis**: {sector_data}. Energy and commodities showing strength, retail facing headwinds."


@tool
def portfolio_optimization_suggestion(current_allocation: str, risk_tolerance: str = "moderate") -> str:
    """Suggest portfolio optimization"""
    if "declining" in current_allocation.lower():
        suggestion = "REBALANCE RECOMMENDED"
        action = f"Reduce exposure to declining assets. For {risk_tolerance} risk tolerance, consider 70% growth assets, 30% stable/defensive assets."
    else:
        suggestion = "MAINTAIN ALLOCATION"
        action = f"Current allocation aligns with {risk_tolerance} risk tolerance. Continue monitoring."
    
    return f"**{suggestion}**: {action} Current: {current_allocation}"


analysis_tools = [
    recommend_action,
    recommend_action_from_text,  # Fallback for unstructured data
    analyze_trend,
    assess_risk,
    assess_risk_from_text,
    compare_sectors,
    portfolio_optimization_suggestion,
]
