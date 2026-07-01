const cityInput = document.getElementById("cityInput");
// Gets the city input element from HTML

const searchBtn = document.getElementById("searchBtn");
// Gets the search button from HTML

const message = document.getElementById("message");
// Gets the message area from HTML

const cityName = document.getElementById("cityName");
// Gets the city name element from HTML

const weatherIcon = document.getElementById("weatherIcon");
// Gets the weather icon element from HTML

const temperature = document.getElementById("temperature");
// Gets the temperature element from HTML

const weatherText = document.getElementById("weatherText");
// Gets the weather status text from HTML

const humidity = document.getElementById("humidity");
// Gets the humidity element from HTML

const wind = document.getElementById("wind");
// Gets the wind element from HTML

const forecastList = document.getElementById("forecastList");
// Gets the forecast list element from HTML

function getWeatherDescription(code) {
  // Converts weather code into simple text and icon

  if (code === 0) {
    // Checks if the weather is clear
    return { text: "Clear sky", icon: "☀️" };
    // Returns clear sky text and icon
  }

  if (code === 1 || code === 2 || code === 3) {
    // Checks if the weather is partly cloudy or cloudy
    return { text: "Cloudy", icon: "⛅" };
    // Returns cloudy text and icon
  }

  if (code >= 51 && code <= 67) {
    // Checks if the weather is drizzle
    return { text: "Drizzle", icon: "🌦️" };
    // Returns drizzle text and icon
  }

  if (code >= 61 && code <= 82) {
    // Checks if the weather is rainy
    return { text: "Rainy", icon: "🌧️" };
    // Returns rainy text and icon
  }

  if (code >= 71 && code <= 77) {
    // Checks if the weather is snowy
    return { text: "Snowy", icon: "❄️" };
    // Returns snowy text and icon
  }

  if (code >= 95) {
    // Checks if the weather is stormy
    return { text: "Thunderstorm", icon: "⛈️" };
    // Returns thunderstorm text and icon
  }

  return { text: "Weather", icon: "🌤️" };
  // Returns default weather text and icon
}

async function getCityData(city) {
  // Gets city information from Open-Meteo geocoding API

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=en&format=json`;
  // Creates the API URL for city search

  const response = await fetch(url);
  // Sends request to the API

  const data = await response.json();
  // Converts API response to JavaScript object

  if (!data.results) {
    // Checks if no city was found
    return null;
    // Returns nothing if city does not exist
  }

  return data.results[0];
  // Returns the first city result
}

async function getWeatherData(latitude, longitude) {
  // Gets weather data using latitude and longitude

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto`;
  // Creates the API URL for weather data

  const response = await fetch(url);
  // Sends request to weather API

  const data = await response.json();
  // Converts API response to JavaScript object

  return data;
  // Returns weather data
}

function showForecast(daily) {
  // Shows the next three days forecast

  forecastList.innerHTML = "";
  // Clears old forecast data

  for (let i = 0; i < 3; i++) {
    // Repeats this code three times

    const item = document.createElement("div");
    // Creates a new div element

    item.className = "forecast-item";
    // Adds CSS class to the div

    const weather = getWeatherDescription(daily.weather_code[i]);
    // Gets weather text and icon for this day

    item.innerHTML = `
      <span>${daily.time[i]}</span>
      <span>${weather.icon}</span>
      <strong>${Math.round(daily.temperature_2m_max[i])}° / ${Math.round(daily.temperature_2m_min[i])}°</strong>
    `;
    // Adds forecast content inside the div

    forecastList.appendChild(item);
    // Adds the forecast item to the page
  }
}

async function searchWeather() {
  // Main function for searching weather

  const city = cityInput.value.trim();
  // Gets city name from input and removes extra spaces

  if (city === "") {
    // Checks if input is empty
    message.textContent = "Please enter a city name.";
    // Shows error message
    return;
    // Stops the function
  }

  message.textContent = "Loading...";
  // Shows loading message

  try {
    // Starts error handling block

    const cityData = await getCityData(city);
    // Gets city data from API

    if (cityData === null) {
      // Checks if city was not found
      message.textContent = "City not found.";
      // Shows city not found message
      return;
      // Stops the function
    }

    const weatherData = await getWeatherData(cityData.latitude, cityData.longitude);
    // Gets weather data from API

    const weather = getWeatherDescription(weatherData.current.weather_code);
    // Converts weather code into text and icon

    cityName.textContent = `${cityData.name}, ${cityData.country}`;
    // Shows city and country name

    weatherIcon.textContent = weather.icon;
    // Shows weather icon

    temperature.textContent = `${Math.round(weatherData.current.temperature_2m)}°C`;
    // Shows current temperature

    weatherText.textContent = weather.text;
    // Shows weather status text

    humidity.textContent = `${weatherData.current.relative_humidity_2m}%`;
    // Shows humidity value

    wind.textContent = `${weatherData.current.wind_speed_10m} km/h`;
    // Shows wind speed

    showForecast(weatherData.daily);
    // Shows three-day forecast

    message.textContent = "";
    // Clears loading message

  } catch (error) {
    // Runs if something goes wrong

    message.textContent = "Something went wrong. Check your internet.";
    // Shows error message
  }
}

searchBtn.addEventListener("click", searchWeather);
// Runs searchWeather when button is clicked

cityInput.addEventListener("keydown", function(event) {
  // Listens for keyboard keys inside input

  if (event.key === "Enter") {
    // Checks if Enter key was pressed
    searchWeather();
    // Runs weather search
  }
});

cityInput.value = "Geneva";
// Sets default city name

searchWeather();
// Loads Geneva weather when page opens