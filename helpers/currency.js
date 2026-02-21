import axios from 'axios';

const CURRENCIES_URL = 'https://rowix.com/currencies.php';

export default async function getCurrencies() {
  try {
    const response = await axios.get(CURRENCIES_URL, { timeout: 10000 });
    if (!Array.isArray(response.data)) {
      console.error('Unexpected currencies payload format.');
      return [];
    }

    return response.data;
  } catch (error) {
    console.error('Failed to fetch currencies:', error.message);
    return [];
  }
}