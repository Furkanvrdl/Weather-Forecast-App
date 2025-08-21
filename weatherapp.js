document.getElementById("showForecastBtn").addEventListener("click", showForecastBtnClick);
document.getElementById("city").addEventListener("input", cityInput);

// Called when city input values change
function cityInput(e) {
    // Extract the text from city input that triggered the callback
    const cityId = e.target.id;
    const city = document.getElementById(cityId).value.trim();
    
    // Only show error message if no city 
    if (city.length === 0) {
       showElement("error-value-" + cityId);
    } else {
       hideElement("error-value-" + cityId);
    }
}

function showForecastBtnClick() {
    const city = document.getElementById("city").value.trim().toUpperCase();

    // Show error message if city field is left blank
    if (city.length === 0) {
        showElement("error-value-city");
    } 
    if( city.length > 0)  // Only proceed if city input is valid
    {
        hideElement("error-value-city"); // Hide error message if input is valid
        hideElement("error-loading-city"); // Hide any previous loading error messages

        showElement("forecast"); // Show the forecast section

        showElement("loading-city");
        showMessage("loading-city", `Loading ${city}...`);

        hideElement("results-city");

        getWeatherForecast(city, "city");

    }
}
async function getWeatherForecast(city, cityId) {
    const apiKey = "feeb1e15933c3850daf212f6801a413c"; 
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=imperial`;

    const response = await fetch(url);
    
    hideElement("loading-" + cityId);

    if(response.ok){
        const weather = await response.json();
        displayForecast(cityId, weather);
    }
    else {
        showElement("error-loading-" + cityId);
        showMessage("error-loading-" + cityId, `Error loading weather for ${city}. Please try again.`);
    }
}

function displayForecast(cityId, weather) {
   showElement("results-" + cityId);

   const cityName = weather.city.name;
   showMessage("city-name", cityName);

   const forecastMap = getSummaryForecast(weather.list);

   let day = 1;
   for (const date in forecastMap) {
      if (day <= 5) {
         const dayForecast = forecastMap[date];
         showMessage(`${cityId}-day${day}-name`, getDayName(date));
         showMessage(`${cityId}-day${day}-temp`, Math.round(dayForecast.temp) + "&deg;");
         showMessage(`${cityId}-day${day}-high`, Math.round(dayForecast.high) + "&deg;");
         showMessage(`${cityId}-day${day}-low`, Math.round(dayForecast.low) + "&deg;");
         showMessage(`${cityId}-day${day}-pressure`, Math.round(dayForecast.pressure) + " hPa");
      }
      day++;
   }
}

function getSummaryForecast(forecastList) {
    const forecast = {};
    
    forecastList.forEach(function (item) {
       const date = item.dt_txt.substr(0, 10);
       const temp = item.main.temp;

       if (date in forecast) {
        //   if (temp < forecast[date].low) {
        //      forecast[date].low = temp;
        //   }
        //   if (temp > forecast[date].high) {
        //      forecast[date].high = temp;
        //   }
        const d = forecast[date];
        d.temp = temp; // Update temp
        d.high = Math.max(d.high, temp); // Math.max()returns the larger of the two values.
        d.low = Math.min(d.low, temp); // Math.min() returns the smaller of the two values.
       }
       else {
          forecast[date] = {
             temp: temp,
             high: temp,
             low: temp,
             pressure: item.main.pressure,
          }   
       }
    });
    
    return forecast;
}

const locationBtn = document.getElementById("showLocationForecastBtn");
if (locationBtn) {
  locationBtn.addEventListener("click", getLocationForecast);
}

function getLocationForecast(){
    if (!navigator.geolocation) {
        showElement("error-location");
      }
      showElement("forecast");
      showElement("loading-city");
      showMessage("loading-city", `Fetching your location...`);
      hideElement("results-city");
      hideElement("error-loading-city");

      navigator.geolocation.getCurrentPosition(async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        const apiKey = "feeb1e15933c3850daf212f6801a413c";
        const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=imperial`;;

        try {
            const response = await fetch(url);
            hideElement("loading-city");
      
            if (!response.ok) {
              showElement("error-loading-city");
              showMessage("error-loading-city", "Error loading weather from your location.");
              return;
            }
      
            const weather = await response.json();
            displayForecast("city", weather);
            
          } catch (err) {
            hideElement("loading-city");
            showElement("error-loading-city");
            showMessage("error-loading-city", "Network error retrieving location forecast.");
          }
        }, (error) => {
          hideElement("loading-city");
          showElement("error-loading-city");
          showMessage("error-loading-city", "Unable to retrieve your location. Please allow location access.");
        });
}


function getDayName(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
}

function showElement(cityId) {
    document.getElementById(cityId).classList.remove("hidden"); // Correct usage
}

function hideElement(cityId) {
    document.getElementById(cityId).classList.add("hidden"); // Correct usage
}
function showMessage(elementId, message) {
    document.getElementById(elementId).innerHTML = message;
}