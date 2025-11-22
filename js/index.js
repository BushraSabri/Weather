(async function () {
  const API_KEY = "0c557e6a6e2b4df4af0191908252011";
  const DAYS = 3;
  const DEFAULT_CITY = "Tripoli";
  const el = (id) => document.getElementById(id);

  const searchInput = el("searchInput");
  const searchBtn = el("searchBtn");

  //~ Debounce
  let typingTimer;
  const TYPING_DELAY = 700;

  searchInput.addEventListener("input", () => {
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => runSearch(searchInput.value), TYPING_DELAY);
  });

  searchBtn.addEventListener("click", () => runSearch(searchInput.value));
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") runSearch(searchInput.value);
  });

  async function fetchWeather(city) {
    const safeCity = encodeURIComponent(city);
    const url = `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${safeCity}&days=${DAYS}&aqi=no&alerts=no`;

    setLoading(true);

    try {
      const res = await fetch(url);
      const data = await res.json();

      if (data.error) throw new Error(data.error.message);

      return data;
    } finally {
      setLoading(false);
    }
  }

  async function runSearch(cityInput) {
    const city = (cityInput || "").trim();
    if (!city) return;

    try {
      const data = await fetchWeather(city);
      displayWeather(data);
    } catch (err) {
      console.error("Error:", err.message);
    }
  }

  function fixIcon(icon) {
    if (icon.startsWith("//")) return "https:" + icon;
    return icon;
  }

  function displayWeather(data) {
    const forecast = data.forecast.forecastday;

    // اليوم الأول
    const day1 = forecast[0];
    document.getElementById("day1-name-day").innerText = getDayName(day1.date);
    document.getElementById("day1-date").innerText = day1.date;
    document.getElementById("day1-city").innerText = data.location.name;

    document.getElementById("day1-icon").src = fixIcon(day1.day.condition.icon);
    document.getElementById("day1-temp").innerText = day1.day.avgtemp_c + "°C";
    document.getElementById("day1-condition").innerText =
      day1.day.condition.text;
    document.getElementById("day1-humidity").innerText = day1.day.avghumidity;
    document.getElementById("day1-wind").innerText = day1.day.maxwind_kph;

    // اليوم الثاني
    const day2 = forecast[1];
    el("day2-name").innerText = getDayName(day2.date);
    el("day2-icon").src = fixIcon(day2.day.condition.icon);
    el("day2-temp").innerText = day2.day.maxtemp_c + "°C";
    el("day2-temp-min").innerText = day2.day.mintemp_c + "°C";
    el("day2-condition").innerText = day2.day.condition.text;

    // اليوم الثالث
    const day3 = forecast[2];
    el("day3-name").innerText = getDayName(day3.date);
    el("day3-icon").src = fixIcon(day3.day.condition.icon);
    el("day3-temp").innerText = day3.day.maxtemp_c + "°C";
    el("day3-temp-min").innerText = day3.day.mintemp_c + "°C";
    el("day3-condition").innerText = day3.day.condition.text;
  }

  function getDayName(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { weekday: "long" });
  }

  function setLoading(state) {
    if (state) {
      searchBtn.disabled = true;
      searchBtn.innerText = "Loading...";
    } else {
      searchBtn.disabled = false;
      searchBtn.innerText = "Find";
    }
  }

  window.addEventListener("load", () => {
    searchInput.value = DEFAULT_CITY;
    runSearch(DEFAULT_CITY);
  });
})();
