// Currency Converter Application
// Bu dastur valyuta konvertorini amalga oshiradi, API orqali kurslarni oladi va foydalanuvchi kiritgan miqdorni konvert qiladi.

// DOM elementlarini olish
const userAmount = document.getElementById("amount");
const baseCurrency = document.getElementById("fromCurrency");
const targetCurrency = document.getElementById("toCurrency");
const outputResult = document.getElementById("convertedAmount");
const rateInfo = document.getElementById("rateText");
const appStatus = document.getElementById("status");
const updateTime = document.getElementById("updatedAt");
const convertAction = document.getElementById("convertBtn");
const swapAction = document.getElementById("swapBtn");

// Valyuta kurslarini saqlash uchun o'zgaruvchi
let currencyRates = {};

// Valyuta variantlarini API orqali olish va dropdownlarni to'ldirish
const fetchCurrencyOptions = async () => {
    try {
        appStatus.textContent = "Retrieving currency list...";

        const apiCall = await fetch("https://open.er-api.com/v6/latest/USD");
        const fetchedData = await apiCall.json();

        if (!fetchedData.rates) {
            throw new Error("No rates available");
        }

        currencyRates = fetchedData.rates;

        const codeList = Object.keys(currencyRates).sort();

        baseCurrency.innerHTML = "";
        targetCurrency.innerHTML = "";

        for (const code of codeList) {
            const baseOpt = document.createElement("option");
            baseOpt.value = code;
            baseOpt.textContent = code;
            baseCurrency.appendChild(baseOpt);

            const targetOpt = document.createElement("option");
            targetOpt.value = code;
            targetOpt.textContent = code;
            targetCurrency.appendChild(targetOpt);
        }

        baseCurrency.value = "USD";
        targetCurrency.value = "UZS";

        appStatus.textContent = "Options ready";
        updateLastRefresh();
        executeConversion();
    } catch (err) {
        console.error(err);
        appStatus.textContent = "Data fetch failed";
        rateInfo.textContent = "Issue detected";
        outputResult.textContent = "Issue detected";
    }
};

// Valyuta konvertatsiyasini amalga oshirish
const executeConversion = () => {
    const amt = parseFloat(userAmount.value);
    const src = baseCurrency.value;
    const dest = targetCurrency.value;

    if (!(src in currencyRates) || !(dest in currencyRates)) {
        outputResult.textContent = "0.00";
        rateInfo.textContent = "Rate not accessible";
        return;
    }

    if (isNaN(amt) || amt < 0) {
        outputResult.textContent = "0.00";
        rateInfo.textContent = "Provide a positive number";
        return;
    }

    const baseUSD = amt / currencyRates[src];
    const finalAmount = baseUSD * currencyRates[dest];
    const singleUnit = (1 / currencyRates[src]) * currencyRates[dest];

    outputResult.textContent = `${finalAmount.toLocaleString("en-US", { maximumFractionDigits: 2 })} ${dest}`;

    rateInfo.textContent = `1 ${src} = ${singleUnit.toLocaleString("en-US", { maximumFractionDigits: 6 })} ${dest}`;

    appStatus.textContent = "Converted successfully";
    updateLastRefresh();
};

// Valyuta tanlovlarini almashtirish
const swapSelections = () => {
    const holder = baseCurrency.value;
    baseCurrency.value = targetCurrency.value;
    targetCurrency.value = holder;
    executeConversion();
};

// Oxirgi yangilanish vaqtini ko'rsatish
const updateLastRefresh = () => {
    const nowTime = new Date();
    updateTime.textContent = `Refreshed: ${nowTime.toLocaleString("uz-UZ")}`;
};

// Hodisalar uchun tinglovchilarni qo'shish
convertAction.addEventListener("click", executeConversion);
swapAction.addEventListener("click", swapSelections);
userAmount.addEventListener("input", executeConversion);
baseCurrency.addEventListener("change", executeConversion);
targetCurrency.addEventListener("change", executeConversion);

fetchCurrencyOptions();