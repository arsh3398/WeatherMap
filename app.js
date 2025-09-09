require([
    "esri/Map",
    "esri/views/MapView",
    "esri/layers/GraphicsLayer",
    "esri/Graphic",
    "esri/symbols/SimpleMarkerSymbol",
    "esri/PopupTemplate"
], function(Map, MapView, GraphicsLayer, Graphic, SimpleMarkerSymbol, PopupTemplate) {

    // Create the map
    const map = new Map({
        basemap: "streets-navigation-vector"
    });

    // Create the map view
    const view = new MapView({
        container: "viewDiv",
        map: map,
        center: [78.9629, 20.5937], // Center of India
        zoom: 5
    });

    // Create graphics layer for weather stations
    const weatherLayer = new GraphicsLayer();
    map.add(weatherLayer);

    // API Configuration
    const API_KEY = "af3a4035a0ce42d990764830250909";
    const CORS_PROXY = "https://corsproxy.io/?";

    // Indian cities with their coordinates
    const INDIAN_CITIES = [
        {"name": "Mumbai", "lat": 19.0760, "lon": 72.8777},
        {"name": "Delhi", "lat": 28.7041, "lon": 77.1025},
        {"name": "Bangalore", "lat": 12.9716, "lon": 77.5946},
        {"name": "Chennai", "lat": 13.0827, "lon": 80.2707},
        {"name": "Kolkata", "lat": 22.5726, "lon": 88.3639},
        {"name": "Hyderabad", "lat": 17.3850, "lon": 78.4867},
        {"name": "Pune", "lat": 18.5204, "lon": 73.8567},
        {"name": "Ahmedabad", "lat": 23.0225, "lon": 72.5714},
        {"name": "Jaipur", "lat": 26.9124, "lon": 75.7873},
        {"name": "Kochi", "lat": 9.9312, "lon": 76.2673},
        {"name": "Goa", "lat": 15.2993, "lon": 74.1240},
        {"name": "Lucknow", "lat": 26.8467, "lon": 80.9462},
        {"name": "Chandigarh", "lat": 30.7333, "lon": 76.7794},
        {"name": "Bhopal", "lat": 23.2599, "lon": 77.4126},
        {"name": "Thiruvananthapuram", "lat": 8.5241, "lon": 76.9366}
    ];

    // Function to get color based on temperature (Celsius)
    function getTemperatureColor(temperature) {
        if (temperature < 10) return "#0066cc";      // Blue - Cold
        if (temperature < 20) return "#66ccff";      // Light Blue - Cool
        if (temperature < 30) return "#ffcc66";      // Yellow - Warm
        if (temperature < 40) return "#ff6600";      // Orange - Hot
        return "#cc0000";                            // Red - Very Hot
    }

    // Function to create weather station graphic
    function createWeatherGraphic(station) {
        const color = getTemperatureColor(station.temperature);
        
        const symbol = new SimpleMarkerSymbol({
            color: color,
            outline: {
                color: "#ffffff",
                width: 2
            },
            size: 12
        });

        const popupTemplate = new PopupTemplate({
            title: station.station_name,
            content: `
                <div class="weather-popup">
                    <div class="weather-detail"><strong>Temperature:</strong> ${station.temperature}°C</div>
                    <div class="weather-detail"><strong>Precipitation:</strong> ${station.precipitation} mm</div>
                    <div class="weather-detail"><strong>Wind Speed:</strong> ${station.wind_speed} km/h</div>
                </div>
            `
        });

        return new Graphic({
            geometry: {
                type: "point",
                longitude: station.coordinates[0],
                latitude: station.coordinates[1]
            },
            symbol: symbol,
            attributes: station,
            popupTemplate: popupTemplate
        });
    }

    // Function to fetch weather data for a single city
    async function fetchCityWeather(city) {
        const apiUrl = `https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${city.lat},${city.lon}&aqi=no`;
        const url = `${CORS_PROXY}${encodeURIComponent(apiUrl)}`;
        
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            const data = await response.json();
            
            // Check if the API returned valid weather data
            if (!data.current) {
                throw new Error('Invalid API response');
            }
            
            return {
                station_name: city.name,
                temperature: Math.round(data.current.temp_c),
                precipitation: Math.round(data.current.precip_mm * 10) / 10,
                wind_speed: Math.round(data.current.wind_kph),
                coordinates: [city.lon, city.lat]
            };
        } catch (error) {
            console.warn(`Failed to fetch weather for ${city.name}:`, error.message);
            return null;
        }
    }

    // Sample weather data as fallback
    function getSampleWeatherData() {
        return [
            {"station_name": "Mumbai", "temperature": 30, "precipitation": 15, "wind_speed": 12, "coordinates": [72.8777, 19.0760]},
            {"station_name": "Delhi", "temperature": 34, "precipitation": 5, "wind_speed": 8, "coordinates": [77.1025, 28.7041]},
            {"station_name": "Bangalore", "temperature": 26, "precipitation": 8, "wind_speed": 6, "coordinates": [77.5946, 12.9716]},
            {"station_name": "Chennai", "temperature": 34, "precipitation": 12, "wind_speed": 14, "coordinates": [80.2707, 13.0827]},
            {"station_name": "Kolkata", "temperature": 31, "precipitation": 18, "wind_speed": 10, "coordinates": [88.3639, 22.5726]},
            {"station_name": "Hyderabad", "temperature": 29, "precipitation": 6, "wind_speed": 7, "coordinates": [78.4867, 17.3850]},
            {"station_name": "Pune", "temperature": 28, "precipitation": 10, "wind_speed": 9, "coordinates": [73.8567, 18.5204]},
            {"station_name": "Ahmedabad", "temperature": 38, "precipitation": 2, "wind_speed": 11, "coordinates": [72.5714, 23.0225]},
            {"station_name": "Jaipur", "temperature": 36, "precipitation": 3, "wind_speed": 13, "coordinates": [75.7873, 26.9124]},
            {"station_name": "Kochi", "temperature": 30, "precipitation": 25, "wind_speed": 8, "coordinates": [76.2673, 9.9312]},
            {"station_name": "Goa", "temperature": 33, "precipitation": 20, "wind_speed": 15, "coordinates": [74.1240, 15.2993]},
            {"station_name": "Lucknow", "temperature": 37, "precipitation": 7, "wind_speed": 6, "coordinates": [80.9462, 26.8467]},
            {"station_name": "Chandigarh", "temperature": 25, "precipitation": 4, "wind_speed": 5, "coordinates": [76.7794, 30.7333]},
            {"station_name": "Bhopal", "temperature": 33, "precipitation": 8, "wind_speed": 7, "coordinates": [77.4126, 23.2599]},
            {"station_name": "Thiruvananthapuram", "temperature": 29, "precipitation": 22, "wind_speed": 12, "coordinates": [76.9366, 8.5241]}
        ];
    }

    // Function to load and display weather data
    async function loadWeatherData() {
        console.log('🌦️ Attempting to fetch real-time weather data...');
        
        try {
            // Clear existing graphics
            weatherLayer.removeAll();
            
            // Fetch weather data for all cities in parallel
            const weatherPromises = INDIAN_CITIES.map(city => fetchCityWeather(city));
            const weatherResults = await Promise.all(weatherPromises);
            
            // Filter out failed requests and add graphics
            const successfulData = weatherResults.filter(data => data !== null);
            
            if (successfulData.length > 0) {
                successfulData.forEach(station => {
                    const graphic = createWeatherGraphic(station);
                    weatherLayer.add(graphic);
                });
                
                console.log(`✅ Loaded real-time weather data for ${successfulData.length}/${INDIAN_CITIES.length} cities`);
                
                const now = new Date();
                console.log(`📅 Last updated: ${now.toLocaleTimeString()}`);
            } else {
                throw new Error('No real-time data available');
            }
            
        } catch (error) {
            console.warn('⚠️ Real-time weather data unavailable, using sample data');
            
            // Use sample data as fallback
            const sampleData = getSampleWeatherData();
            sampleData.forEach(station => {
                const graphic = createWeatherGraphic(station);
                weatherLayer.add(graphic);
            });
            
            console.log(`📊 Displaying sample weather data for ${sampleData.length} cities`);
            
            // Try to fetch real data again in 2 minutes
            setTimeout(() => {
                console.log('🔄 Retrying real-time data fetch...');
                loadWeatherData();
            }, 120000);
        }
    }

    // Load weather data when the view is ready
    view.when(() => {
        loadWeatherData();
        
        // Set up auto-refresh every 10 minutes (600000 ms) to respect API limits
        setInterval(loadWeatherData, 600000);
    });

});