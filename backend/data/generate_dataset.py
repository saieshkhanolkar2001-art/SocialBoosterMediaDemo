"""
Generate comprehensive ORIX Bank asset portfolio dataset (1000 entries)
"""
import json
import random
from typing import List, Dict, Any

# Asset templates by category
ASSET_CATEGORIES = {
    "Real Estate": {
        "sub_sectors": ["Office Buildings", "Logistics", "Retail", "Residential", "Hotels", "Data Centers"],
        "regions": ["Japan", "United States", "Singapore", "Australia", "United Kingdom", "Germany"],
        "metrics": {"occupancy_rate": (85, 99), "profit_margin": (15, 35), "growth_rate": (-5, 25)}
    },
    "Aviation": {
        "sub_sectors": ["Narrow-body Aircraft", "Wide-body Aircraft", "Regional Jets", "Cargo Aircraft"],
        "regions": ["Asia-Pacific", "Middle East", "Americas", "Europe"],
        "metrics": {"utilization_rate": (80, 98), "profit_margin": (25, 40), "growth_rate": (-10, 30)}
    },
    "Corporate Lending": {
        "sub_sectors": ["Technology", "Manufacturing", "Healthcare", "Retail", "Energy", "Financial Services"],
        "regions": ["Japan", "Asia", "United States", "Europe"],
        "metrics": {"npl_ratio": (0.5, 8.5), "profit_margin": (12, 25), "growth_rate": (-15, 20)}
    },
    "Infrastructure": {
        "sub_sectors": ["Renewable Energy", "Highways", "Airports", "Ports", "Water Treatment", "Telecom Towers"],
        "regions": ["Asia-Pacific", "United States", "Europe", "Latin America"],
        "metrics": {"utilization_rate": (70, 95), "profit_margin": (20, 70), "growth_rate": (5, 88)}
    },
    "Auto Leasing": {
        "sub_sectors": ["Corporate Fleet", "Consumer Auto", "Commercial Vehicles", "Electric Vehicles"],
        "regions": ["Japan", "United States", "Europe", "Asia"],
        "metrics": {"utilization_rate": (88, 98), "profit_margin": (10, 22), "growth_rate": (3, 18)}
    },
    "Equipment Finance": {
        "sub_sectors": ["Construction Equipment", "Medical Equipment", "IT Equipment", "Industrial Machinery"],
        "regions": ["Japan", "United States", "Europe", "Asia-Pacific"],
        "metrics": {"utilization_rate": (75, 95), "profit_margin": (15, 28), "growth_rate": (2, 20)}
    },
    "Ship Finance": {
        "sub_sectors": ["Container Ships", "Tankers", "Bulk Carriers", "LNG Carriers"],
        "regions": ["Global", "Asia-Pacific", "Europe"],
        "metrics": {"utilization_rate": (60, 92), "profit_margin": (8, 30), "growth_rate": (-20, 15)}
    },
    "Private Equity": {
        "sub_sectors": ["Buyouts", "Growth Capital", "Distressed Assets", "Real Estate PE"],
        "regions": ["Japan", "United States", "Asia-Pacific", "Europe"],
        "metrics": {"irr": (8, 35), "profit_margin": (25, 50), "growth_rate": (-5, 35)}
    },
    "Venture Capital": {
        "sub_sectors": ["Early Stage", "Growth Stage", "Fintech", "Healthcare Tech", "CleanTech"],
        "regions": ["United States", "China", "India", "Southeast Asia", "Europe"],
        "metrics": {"irr": (-20, 45), "profit_margin": (-25, 40), "growth_rate": (-25, 80)}
    },
    "Debt Investment": {
        "sub_sectors": ["Senior Loans", "Mezzanine", "High Yield", "Structured Credit"],
        "regions": ["United States", "Europe", "Asia"],
        "metrics": {"yield": (5, 12), "profit_margin": (8, 18), "growth_rate": (2, 10)}
    }
}

RISK_LEVELS = ["Low", "Medium", "High", "Very High"]

CITIES = {
    "Japan": ["Tokyo", "Osaka", "Nagoya", "Fukuoka", "Sapporo"],
    "United States": ["New York", "San Francisco", "Chicago", "Dallas", "Miami", "Seattle"],
    "Asia-Pacific": ["Singapore", "Sydney", "Melbourne", "Bangkok", "Jakarta"],
    "Europe": ["London", "Paris", "Frankfurt", "Amsterdam", "Madrid"],
    "China": ["Shanghai", "Beijing", "Shenzhen", "Guangzhou"],
    "India": ["Mumbai", "Bangalore", "Delhi", "Hyderabad"]
}

def generate_asset_id(sector: str, region: str, index: int) -> str:
    """Generate unique asset ID"""
    sector_code = sector.replace(" ", "")[:4].upper()
    region_code = region.replace(" ", "")[:4].upper()
    return f"{sector_code}-{region_code}-{index:04d}"

def calculate_risk_level(growth_rate: float, profit_margin: float, sector: str) -> str:
    """Calculate risk level based on metrics"""
    risk_score = 0
    
    # Growth factor
    if growth_rate < -10:
        risk_score += 3
    elif growth_rate < 0:
        risk_score += 2
    elif growth_rate > 40:
        risk_score += 1
    
    # Margin factor
    if profit_margin < 10:
        risk_score += 2
    elif profit_margin < 15:
        risk_score += 1
    
    # Sector factor
    if sector in ["Venture Capital", "Ship Finance", "Corporate Lending"]:
        risk_score += 1
    
    if risk_score >= 5:
        return "Very High"
    elif risk_score >= 3:
        return "High"
    elif risk_score >= 1:
        return "Medium"
    return "Low"

def generate_revenue(sector: str, growth_rate: float) -> tuple:
    """Generate revenue figures based on sector and growth"""
    # Base revenue ranges by sector (in millions USD)
    base_ranges = {
        "Real Estate": (50, 500),
        "Aviation": (100, 800),
        "Corporate Lending": (30, 300),
        "Infrastructure": (20, 400),
        "Auto Leasing": (40, 250),
        "Equipment Finance": (25, 200),
        "Ship Finance": (30, 300),
        "Private Equity": (50, 500),
        "Venture Capital": (10, 200),
        "Debt Investment": (20, 150)
    }
    
    base_revenue = random.uniform(*base_ranges.get(sector, (50, 300)))
    current_revenue = base_revenue * (1 + growth_rate / 100)
    
    return round(base_revenue, 2), round(current_revenue, 2)

def generate_asset(index: int) -> Dict[str, Any]:
    """Generate a single asset entry"""
    
    # Select random category
    sector = random.choice(list(ASSET_CATEGORIES.keys()))
    category = ASSET_CATEGORIES[sector]
    
    # Select sub-sector and region
    sub_sector = random.choice(category["sub_sectors"])
    region = random.choice(category["regions"])
    
    # Generate metrics
    metrics = {}
    for metric, (min_val, max_val) in category["metrics"].items():
        metrics[metric] = round(random.uniform(min_val, max_val), 2)
    
    # Extract key metrics
    profit_margin = metrics.get("profit_margin", random.uniform(10, 30))
    growth_rate = metrics.get("growth_rate", random.uniform(-5, 15))
    
    # Generate revenue
    prev_revenue, current_revenue = generate_revenue(sector, growth_rate)
    
    # Calculate risk
    risk_level = calculate_risk_level(growth_rate, profit_margin, sector)
    
    # Generate asset ID and name
    asset_id = generate_asset_id(sector, region, index)
    city = random.choice(CITIES.get(region, ["Metropolitan Area"]))
    asset_name = f"ORIX {sub_sector} - {city}"
    
    # Generate quarter/year
    quarter = random.choice(["Q1", "Q2", "Q3", "Q4"])
    year = random.choice([2023, 2024])
    
    # Build content description
    content = f"{asset_name} ({asset_id}) - {quarter} {year} Performance Report: "
    
    if sector == "Real Estate":
        occupancy = metrics.get("occupancy_rate", 92)
        content += f"Property portfolio value ${current_revenue}M with {occupancy}% occupancy rate. "
        content += f"Net operating income grew {growth_rate}% YoY. Profit margin: {profit_margin}%. "
        content += f"Located in {city}, {region}. Specializes in {sub_sector.lower()}."
    
    elif sector == "Aviation":
        utilization = metrics.get("utilization_rate", 90)
        content += f"Fleet assets valued at ${current_revenue}M with {utilization}% utilization rate. "
        content += f"Lease revenue grew {growth_rate}% YoY. Profit margin: {profit_margin}%. "
        content += f"Operating in {region}. Fleet type: {sub_sector}."
    
    elif sector == "Corporate Lending":
        npl_ratio = metrics.get("npl_ratio", 2.0)
        content += f"Loan portfolio of ${current_revenue}M to {sub_sector.lower()} sector. "
        content += f"Net interest income grew {growth_rate}% YoY. NPL ratio: {npl_ratio}%. "
        content += f"Profit margin: {profit_margin}%. Active in {region} market."
    
    elif sector == "Infrastructure":
        utilization = metrics.get("utilization_rate", 85)
        content += f"Infrastructure asset generating ${current_revenue}M revenue with {utilization}% capacity utilization. "
        content += f"Revenue grew {growth_rate}% YoY. EBITDA margin: {profit_margin}%. "
        content += f"Project type: {sub_sector} in {region}."
    
    elif sector in ["Auto Leasing", "Equipment Finance"]:
        utilization = metrics.get("utilization_rate", 92)
        content += f"Leasing portfolio of ${current_revenue}M with {utilization}% asset utilization. "
        content += f"Revenue grew {growth_rate}% YoY. Profit margin: {profit_margin}%. "
        content += f"Focus: {sub_sector} in {region}."
    
    elif sector == "Ship Finance":
        utilization = metrics.get("utilization_rate", 80)
        content += f"Maritime portfolio of ${current_revenue}M with {utilization}% fleet utilization. "
        content += f"Charter revenue {'grew' if growth_rate > 0 else 'declined'} {abs(growth_rate)}% YoY. "
        content += f"Profit margin: {profit_margin}%. Vessel type: {sub_sector}."
    
    elif sector == "Private Equity":
        irr = metrics.get("irr", 20)
        content += f"PE fund with ${current_revenue}M in distributions. Internal Rate of Return: {irr}%. "
        content += f"NAV {'increased' if growth_rate > 0 else 'decreased'} {abs(growth_rate)}% YoY. "
        content += f"Profit margin: {profit_margin}%. Strategy: {sub_sector} in {region}."
    
    elif sector == "Venture Capital":
        irr = metrics.get("irr", 15)
        content += f"VC fund with ${current_revenue}M portfolio value. IRR: {irr}%. "
        content += f"Portfolio valuation {'increased' if growth_rate > 0 else 'decreased'} {abs(growth_rate)}% YoY. "
        content += f"Net margin: {profit_margin}%. Focus: {sub_sector} in {region}."
    
    elif sector == "Debt Investment":
        yield_rate = metrics.get("yield", 7.5)
        content += f"Debt fund generating ${current_revenue}M income with {yield_rate}% yield. "
        content += f"Portfolio grew {growth_rate}% YoY. Net interest margin: {profit_margin}%. "
        content += f"Strategy: {sub_sector} in {region}."
    
    content += f" Risk Level: {risk_level}."
    
    # Build metadata
    metadata = {
        "asset_id": asset_id,
        "asset_name": asset_name,
        "quarter": quarter,
        "year": str(year),
        "region": region,
        "city": city,
        "sector": sector,
        "sub_sector": sub_sector,
        "revenue": f"{current_revenue}M USD",
        "previous_revenue": f"{prev_revenue}M USD",
        "profit_margin": f"{profit_margin}%",
        "growth_rate": f"{growth_rate}%",
        "risk_level": risk_level
    }
    
    # Add sector-specific metadata
    if "occupancy_rate" in metrics:
        metadata["occupancy_rate"] = f"{metrics['occupancy_rate']}%"
    if "utilization_rate" in metrics:
        metadata["utilization_rate"] = f"{metrics['utilization_rate']}%"
    if "npl_ratio" in metrics:
        metadata["npl_ratio"] = f"{metrics['npl_ratio']}%"
    if "irr" in metrics:
        metadata["irr"] = f"{metrics['irr']}%"
    if "yield" in metrics:
        metadata["yield"] = f"{metrics['yield']}%"
    
    return {
        "content": content,
        "metadata": metadata
    }

def generate_dataset(num_assets: int = 1000) -> List[Dict[str, Any]]:
    """Generate complete dataset"""
    print(f"Generating {num_assets} ORIX asset entries...")
    
    assets = []
    for i in range(1, num_assets + 1):
        asset = generate_asset(i)
        assets.append(asset)
        
        if i % 100 == 0:
            print(f"Generated {i}/{num_assets} assets...")
    
    print(f"Generated {len(assets)} assets successfully!")
    return assets

def main():
    """Main execution"""
    # Generate dataset
    dataset = generate_dataset(1000)
    
    # Save to file
    output_path = "/home/saiesh/Documents/Projects/MclarenSS-Zero-Shot/backend/data/orix_asset_portfolio.json"
    
    with open(output_path, 'w') as f:
        json.dump(dataset, f, indent=2)
    
    print(f"Dataset saved to {output_path}")
    
    # Print statistics
    sectors = {}
    risk_levels = {}
    for asset in dataset:
        sector = asset["metadata"]["sector"]
        risk = asset["metadata"]["risk_level"]
        sectors[sector] = sectors.get(sector, 0) + 1
        risk_levels[risk] = risk_levels.get(risk, 0) + 1
    
    print("\n Dataset Statistics:")
    print(f"Total Assets: {len(dataset)}")
    print("\nBy Sector:")
    for sector, count in sorted(sectors.items(), key=lambda x: x[1], reverse=True):
        print(f"  {sector}: {count}")
    print("\nBy Risk Level:")
    for risk, count in sorted(risk_levels.items()):
        print(f"  {risk}: {count}")

if __name__ == "__main__":
    main()
