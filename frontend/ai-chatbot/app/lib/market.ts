import * as cheerio from 'cheerio';

export async function getLiveMarketData() {
  try {
    const response = await fetch('https://www.tickertape.in/', {
      // Revalidate this specific fetch every 300 seconds (5 mins)
      next: { revalidate: 300 }, 
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
      },
    });

    const html = await response.text();
    const $ = cheerio.load(html);

    // Extraction logic targeting the price classes from the site
    const indices = $('.indices-fold li');
    
    return {
      nifty: {
        price: indices.eq(0).find('.price-text').first().text().trim() || '0',
        change: indices.eq(0).find('.percentage-text').last().text().trim() || '0',
      },
      sensex: {
        price: indices.eq(1).find('.price-text').first().text().trim() || '0',
        change: indices.eq(1).find('.percentage-text').last().text().trim() || '0',
      },
      gold: {
        price: indices.eq(1).find('.jsx-2410516932 jsx-1300071939').first().text().trim() || '0',
        change: indices.eq(1).find('.percentage-text').last().text().trim() || '0',
      },
      mood: $('.mmi-text-section span').last().text().trim() || '0',
    };
  } catch (error) {
    console.error("Scraper Error:", error);
    return null;
  }
}