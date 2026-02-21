import getCurrencies from './helpers/currency.js';
import { bot } from './lib/bot.js';

const LIST_ALL_CALLBACK = 'list_all_currencies';
const CURRENCY_CALLBACK_PREFIX = 'cur_';
const START_MESSAGE = 'გამარჯობა! დააკლიეკ ღილაკს არსებული ვატუტების სანახავად, შემდეგ დააკლიკეთ ან დაწერეთ /ვალუტის კოდი დეტალების სანახავად';

let currencies = [];
let currenciesByCode = new Map();

const initMenu = {
  reply_markup: {
    inline_keyboard: [[{ text: 'List All', callback_data: LIST_ALL_CALLBACK }]],
  },
};

function formatCurrencyDetails(currency) {
  return `Code: ${currency.code} | Name: ${currency.name} | Symbol: ${currency.symbol} | Rate: ${currency.rate}`;
}

function formatAllCurrencies(data = []) {
  if (!Array.isArray(data) || data.length === 0) {
    return 'No currencies found.';
  }

  return data.map((item) => `${item.symbol} ${item.code} - ${item.rate}`).join(', ');
}

function constructMenu(data = []) {
  const menu = {
    reply_markup: {
      inline_keyboard: [],
    },
  };

  if (!Array.isArray(data) || data.length === 0) {
    menu.reply_markup.inline_keyboard.push([
      { text: 'No currencies available', callback_data: LIST_ALL_CALLBACK },
    ]);
    return menu;
  }

  for (let i = 0; i < data.length; i += 2) {
    const row = [];

    row.push({
      text: data[i].code,
      callback_data: `${CURRENCY_CALLBACK_PREFIX}${data[i].code}`,
    });

    if (data[i + 1]) {
      row.push({
        text: data[i + 1].code,
        callback_data: `${CURRENCY_CALLBACK_PREFIX}${data[i + 1].code}`,
      });
    }

    menu.reply_markup.inline_keyboard.push(row);
  }

  return menu;
}

function rebuildCurrencyLookup(data = []) {
  currenciesByCode = new Map(
    data.map((item) => [String(item.code).toUpperCase(), item])
  );
}

async function loadCurrencies() {
  const data = await getCurrencies();
  currencies = Array.isArray(data) ? data : [];
  rebuildCurrencyLookup(currencies);
}

function registerCommandHandlers() {
  bot.onText(/^\/start$/, (msg) => {
    bot.sendMessage(msg.chat.id, START_MESSAGE, initMenu);
  });

  bot.onText(/^\/all$/, (msg) => {
    const menu = constructMenu(currencies);
    bot.sendMessage(msg.chat.id, formatAllCurrencies(currencies), menu);
  });

  bot.onText(/^\/([A-Za-z]{2,12})$/, (msg, match) => {
    const rawCommand = match?.[1];
    if (!rawCommand) {
      return;
    }

    const command = rawCommand.toUpperCase();
    if (command === 'START' || command === 'ALL') {
      return;
    }

    const currency = currenciesByCode.get(command);
    if (!currency) {
      bot.sendMessage(msg.chat.id, `Unknown currency code: ${command}`);
      return;
    }

    bot.sendMessage(msg.chat.id, formatCurrencyDetails(currency));
  });
}

function registerCallbackHandlers() {
  bot.on('callback_query', (callbackQuery) => {
    const callbackMessage = callbackQuery.message;
    const callbackData = callbackQuery.data;

    if (!callbackMessage || !callbackMessage.chat || !callbackData) {
      bot.answerCallbackQuery(callbackQuery.id);
      return;
    }

    const chatId = callbackMessage.chat.id;

    if (callbackData === LIST_ALL_CALLBACK) {
      const menu = constructMenu(currencies);
      bot.sendMessage(chatId, formatAllCurrencies(currencies), menu);
      bot.answerCallbackQuery(callbackQuery.id);
      return;
    }

    if (callbackData.startsWith(CURRENCY_CALLBACK_PREFIX)) {
      const currencyCode = callbackData.slice(CURRENCY_CALLBACK_PREFIX.length).toUpperCase();
      const currency = currenciesByCode.get(currencyCode);

      if (!currency) {
        bot.sendMessage(chatId, `Unknown currency code: ${currencyCode}`);
        bot.answerCallbackQuery(callbackQuery.id);
        return;
      }

      bot.sendMessage(chatId, formatCurrencyDetails(currency));
    }

    bot.answerCallbackQuery(callbackQuery.id);
  });
}

async function init() {
  await loadCurrencies();
  registerCommandHandlers();
  registerCallbackHandlers();
}

init()
  .then(() => {
    console.log('Bot is running');
  })
  .catch((error) => {
    console.error('Initialization error:', error.message);
  });