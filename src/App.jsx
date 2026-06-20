import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  MapPin, 
  Wind, 
  Droplets, 
  Thermometer, 
  Sunrise, 
  Sunset, 
  Eye, 
  ShieldAlert, 
  AlertCircle, 
  RefreshCw, 
  Navigation,
  CloudSun,
  Calendar,
  Clock,
  Gauge,
  Cloud
} from 'lucide-react';
import { getWeatherDetails, getAQIDetails } from './utils/weatherMapper';
import './App.css';

function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [selectedCity, setSelectedCity] = useState({
    name: 'London',
    country: 'United Kingdom',
    latitude: 51.5085,
    longitude: -0.1257,
    timezone: 'Europe/London'
  });
  const [weatherData, setWeatherData] = useState(null);
  const [aqiData, setAqiData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [unit, setUnit] = useState('C');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch suggestions for City Autocomplete (with Debounce and AbortController)
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const delayDebounce = setTimeout(() => {
      const controller = new AbortController();
      
      fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchQuery)}&count=6&language=en&format=json`, { signal: controller.signal })
        .then(res => {
          if (!res.ok) throw new Error('Failed to fetch cities');
          return res.json();
        })
        .then(data => {
          if (data.results) {
            setSuggestions(data.results);
          } else {
            setSuggestions([]);
          }
        })
        .catch(err => {
          if (err.name !== 'AbortError') {
            console.error('Error fetching suggestions:', err);
          }
        });

      return () => controller.abort();
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  // Fetch Weather & AQI data in parallel (with cleanup and loading state)
  useEffect(() => {
    if (!selectedCity) return;

    let isMounted = true;
    setLoading(true);
    setError(null);

    const controller = new AbortController();

    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${selectedCity.latitude}&longitude=${selectedCity.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,uv_index&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum&timezone=${encodeURIComponent(selectedCity.timezone || 'auto')}`;
    const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${selectedCity.latitude}&longitude=${selectedCity.longitude}&current=us_aqi`;

    Promise.all([
      fetch(weatherUrl, { signal: controller.signal }).then(res => {
        if (!res.ok) throw new Error('Unable to retrieve weather forecast for this location.');
        return res.json();
      }),
      fetch(aqiUrl, { signal: controller.signal })
        .then(res => {
          if (!res.ok) return null;
          return res.json();
        })
        .catch(() => null) // Fallback silently if AQI is not available
    ])
      .then(([weather, aqi]) => {
        if (isMounted) {
          setWeatherData(weather);
          setAqiData(aqi);
          setLoading(false);
        }
      })
      .catch(err => {
        if (err.name !== 'AbortError' && isMounted) {
          console.error('Fetch error:', err);
          setError(err.message || 'An unexpected error occurred while loading weather data.');
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [selectedCity]);

  // Request browser Geolocation
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        
        fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`)
          .then(res => res.json())
          .then(data => {
            const cityName = data.city || data.locality || 'Current Location';
            const countryName = data.countryName || '';
            setSelectedCity({
              name: cityName,
              country: countryName,
              latitude,
              longitude,
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'auto'
            });
            setSearchQuery('');
            setIsDropdownOpen(false);
          })
          .catch(err => {
            console.error('Error reverse geocoding:', err);
            setSelectedCity({
              name: 'Your Location',
              country: `(${latitude.toFixed(2)}, ${longitude.toFixed(2)})`,
              latitude,
              longitude,
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'auto'
            });
            setSearchQuery('');
            setIsDropdownOpen(false);
          });
      },
      (err) => {
        console.error('Geolocation error:', err);
        let errMsg = 'Failed to retrieve your position. Please search manually.';
        if (err.code === err.PERMISSION_DENIED) {
          errMsg = 'Location permission denied. Please allow browser location access or search manually.';
        }
        setError(errMsg);
        setLoading(false);
      }
    );
  };

  const handleCitySelect = (city) => {
    setSelectedCity({
      name: city.name,
      country: city.country || city.admin1 || '',
      latitude: city.latitude,
      longitude: city.longitude,
      timezone: city.timezone
    });
    setSearchQuery('');
    setIsDropdownOpen(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      if (suggestions.length > 0) {
        handleCitySelect(suggestions[0]);
      }
    }
  };

  const retryFetch = () => {
    // Re-trigger the selectedCity useEffect by shallow copying
    setSelectedCity(prev => ({ ...prev }));
  };

  // Temperature Formatter helper
  const formatTemp = (tempC) => {
    if (unit === 'F') {
      return `${Math.round((tempC * 9 / 5) + 32)}°F`;
    }
    return `${Math.round(tempC)}°C`;
  };

  // Wind speed conversion helper
  const formatWind = (speedKmh) => {
    if (unit === 'F') {
      return `${Math.round(speedKmh * 0.621371)} mph`;
    }
    return `${Math.round(speedKmh)} km/h`;
  };

  // Parse Hourly Forecast (next 24 hours starting from current hour)
  const getNext24Hours = () => {
    if (!weatherData || !weatherData.hourly) return [];
    
    const hourly = weatherData.hourly;
    const now = new Date();
    const currentHourString = now.toISOString().slice(0, 13) + ':00';
    
    let startIndex = hourly.time.findIndex(t => t.startsWith(currentHourString.slice(0, 13)));
    if (startIndex === -1) {
      const nowTime = now.getTime();
      startIndex = hourly.time.findIndex(t => new Date(t).getTime() >= nowTime);
    }
    if (startIndex === -1) startIndex = 0;

    const result = [];
    for (let i = startIndex; i < Math.min(startIndex + 24, hourly.time.length); i++) {
      result.push({
        time: hourly.time[i],
        temp: hourly.temperature_2m[i],
        code: hourly.weather_code[i],
        pop: hourly.precipitation_probability ? hourly.precipitation_probability[i] : 0
      });
    }
    return result;
  };

  // Formatting helpers
  const formatHour = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: 'numeric', hour12: true });
  };

  const formatDay = (isoString) => {
    const date = new Date(isoString);
    const today = new Date();
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    }
    return date.toLocaleDateString([], { weekday: 'long' });
  };

  const getWindDirection = (deg) => {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(deg / 22.5) % 16;
    return directions[index];
  };

  const getUVWarning = (uv) => {
    if (uv <= 2) return 'Low risk';
    if (uv <= 5) return 'Moderate risk';
    if (uv <= 7) return 'High risk';
    if (uv <= 10) return 'Very High risk';
    return 'Extreme risk';
  };

  const formatTimeOnly = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  // Determine App Theme & Weather Styling based on current condition WMO Code
  const currentDetails = weatherData && weatherData.current 
    ? getWeatherDetails(weatherData.current.weather_code, weatherData.current.is_day)
    : getWeatherDetails(0, 1);

  const hourlyForecast = getNext24Hours();

  // Skeleton Loader Card component
  const SkeletonLoader = () => (
    <div className="dashboard-grid animate-fade-in">
      <div className="glass-card current-weather-card" style={{ minHeight: '520px' }}>
        <div className="shimmer-bg shimmer-text" style={{ width: '60%', height: '36px', marginBottom: '1rem' }} />
        <div className="shimmer-bg shimmer-text" style={{ width: '40%', height: '20px', marginBottom: '2rem' }} />
        <div className="shimmer-bg shimmer-circle animate-float" style={{ width: '120px', height: '120px', marginBottom: '2rem' }} />
        <div className="shimmer-bg shimmer-text" style={{ width: '50%', height: '60px', marginBottom: '1.5rem' }} />
        <div className="shimmer-bg shimmer-text" style={{ width: '70%', height: '24px', marginBottom: '2rem' }} />
        <div className="divider" />
        <div className="mini-stats">
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div className="shimmer-bg shimmer-circle" style={{ width: '40px', height: '40px' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
              <div className="shimmer-bg shimmer-text" style={{ width: '40px', height: '10px' }} />
              <div className="shimmer-bg shimmer-text" style={{ width: '60px', height: '16px' }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div className="shimmer-bg shimmer-circle" style={{ width: '40px', height: '40px' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
              <div className="shimmer-bg shimmer-text" style={{ width: '40px', height: '10px' }} />
              <div className="shimmer-bg shimmer-text" style={{ width: '60px', height: '16px' }} />
            </div>
          </div>
        </div>
      </div>

      <div className="forecast-section">
        <div>
          <div className="shimmer-bg shimmer-text" style={{ width: '150px', height: '24px', marginBottom: '1.25rem' }} />
          <div style={{ display: 'flex', gap: '1rem', overflow: 'hidden' }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="glass-card" style={{ padding: '1.25rem 0.75rem', minWidth: '90px', alignItems: 'center', gap: '0.75rem' }}>
                <div className="shimmer-bg shimmer-text" style={{ width: '40px', height: '14px' }} />
                <div className="shimmer-bg shimmer-circle" style={{ width: '32px', height: '32px' }} />
                <div className="shimmer-bg shimmer-text" style={{ width: '30px', height: '18px' }} />
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="shimmer-bg shimmer-text" style={{ width: '150px', height: '24px', marginBottom: '1.25rem' }} />
          <div className="details-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="glass-card" style={{ padding: '1.25rem', gap: '0.75rem' }}>
                <div className="shimmer-bg shimmer-text" style={{ width: '60px', height: '12px' }} />
                <div className="shimmer-bg shimmer-text" style={{ width: '80px', height: '24px' }} />
                <div className="shimmer-bg shimmer-text" style={{ width: '100px', height: '12px' }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`app-container ${currentDetails.bgClass}`}>
      <div className="content-wrapper">
        
        {/* Navigation & Search Bar Header */}
        <header className="app-header">
          <div className="brand">
            <CloudSun className="brand-icon" size={32} />
            <h1>SkyFlow</h1>
          </div>

          <div className="search-section" ref={dropdownRef}>
            <div className="search-bar-wrapper">
              <Search size={20} className="search-icon" style={{ opacity: 0.6, marginRight: '0.5rem' }} />
              <input
                type="text"
                className="search-input"
                placeholder="Search city (e.g. Paris, Tokyo...)"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsDropdownOpen(true);
                }}
                onFocus={() => setIsDropdownOpen(true)}
                onKeyDown={handleKeyDown}
              />
              <div className="search-actions">
                <button 
                  type="button" 
                  className="icon-btn" 
                  onClick={handleUseCurrentLocation}
                  title="Use Current Location"
                >
                  <Navigation size={18} />
                </button>
              </div>
            </div>

            {/* Recommendations Dropdown */}
            {isDropdownOpen && searchQuery.trim().length >= 2 && (
              <div className="suggestions-dropdown">
                {suggestions.length > 0 ? (
                  suggestions.map((city, idx) => (
                    <button
                      key={`${city.latitude}-${city.longitude}-${idx}`}
                      className="suggestion-item"
                      onClick={() => handleCitySelect(city)}
                    >
                      <span className="suggestion-name">{city.name}</span>
                      <span className="suggestion-details">
                        {city.admin1 ? `${city.admin1}, ` : ''}{city.country || ''} 
                        <span style={{ opacity: 0.5 }}> • {city.latitude.toFixed(2)}°, {city.longitude.toFixed(2)}°</span>
                      </span>
                    </button>
                  ))
                ) : (
                  <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    No matching cities found
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="utils-section">
            <button 
              type="button" 
              className="toggle-unit-btn"
              onClick={() => setUnit(u => u === 'C' ? 'F' : 'C')}
            >
              Switch to °{unit === 'C' ? 'F' : 'C'}
            </button>
          </div>
        </header>

        {/* Error Handling Cards */}
        {error ? (
          <div className="error-card">
            <AlertCircle className="error-icon" />
            <h2 className="error-title">Something went wrong</h2>
            <p className="error-msg">{error}</p>
            <button type="button" className="retry-btn" onClick={retryFetch}>
              <RefreshCw size={16} style={{ marginRight: '0.5rem', display: 'inline-block', verticalAlign: 'middle' }} />
              Retry Request
            </button>
          </div>
        ) : loading ? (
          <SkeletonLoader />
        ) : weatherData ? (
          /* Main Dashboard layout */
          <div className="dashboard-grid animate-fade-in">
            
            {/* Left Card: Current Weather Condition */}
            <main className="glass-card current-weather-card">
              <div className="location-info">
                <h2 className="city-name">{selectedCity.name}</h2>
                <div className="country-name">{selectedCity.country}</div>
                <div className="date-time">
                  {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                </div>
              </div>

              <div className="weather-visual">
                {React.createElement(currentDetails.icon, { className: 'weather-icon-main animate-float' })}
                <div className="temperature-display">
                  {formatTemp(weatherData.current.temperature_2m)}
                </div>
                <div className="condition-text">{currentDetails.description}</div>
                <div className="apparent-temp">
                  Feels like {formatTemp(weatherData.current.apparent_temperature)}
                </div>
              </div>

              <div className="divider" />

              <div className="mini-stats">
                <div className="mini-stat-item">
                  <div className="mini-stat-icon">
                    <Wind size={20} />
                  </div>
                  <div className="mini-stat-details">
                    <span className="mini-stat-label">Wind</span>
                    <span className="mini-stat-value">{formatWind(weatherData.current.wind_speed_10m)}</span>
                  </div>
                </div>
                <div className="mini-stat-item">
                  <div className="mini-stat-icon">
                    <Droplets size={20} />
                  </div>
                  <div className="mini-stat-details">
                    <span className="mini-stat-label">Humidity</span>
                    <span className="mini-stat-value">{weatherData.current.relative_humidity_2m}%</span>
                  </div>
                </div>
              </div>
            </main>

            {/* Right Panel: Hourly forecast, details grid, and 7-day outlook */}
            <div className="forecast-section">
              
              {/* Hourly Forecast */}
              <section className="glass-card">
                <h3 className="section-title">
                  <Clock size={18} />
                  24-Hour Forecast
                </h3>
                <div className="hourly-forecast-container">
                  {hourlyForecast.map((hour, index) => {
                    const hourDetails = getWeatherDetails(hour.code, 1); // default day theme for mini cards
                    return (
                      <div className="hourly-card" key={index}>
                        <span className="hourly-time">{formatHour(hour.time)}</span>
                        {React.createElement(hourDetails.icon, { className: 'hourly-icon' })}
                        <span className="hourly-temp">{formatTemp(hour.temp)}</span>
                        {hour.pop > 0 && (
                          <span className="hourly-pop">
                            <Droplets size={8} />
                            {hour.pop}%
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Grid of Weather Details */}
              <section className="details-grid">
                
                {/* Feels Like Details */}
                <div className="detail-card">
                  <div className="detail-header">
                    <Thermometer className="detail-icon" />
                    <span>Apparent Temp</span>
                  </div>
                  <div className="detail-value">{formatTemp(weatherData.current.apparent_temperature)}</div>
                  <div className="detail-desc">
                    {weatherData.current.apparent_temperature > weatherData.current.temperature_2m 
                      ? 'Feels warmer than the actual temperature.' 
                      : 'Feels cooler than the actual temperature.'}
                  </div>
                </div>

                {/* Air Quality Index Card */}
                {aqiData && aqiData.current && (
                  <div className="detail-card">
                    <div className="detail-header">
                      <ShieldAlert className="detail-icon" />
                      <span>Air Quality (AQI)</span>
                    </div>
                    <div className="detail-value" style={{ color: getAQIDetails(aqiData.current.us_aqi).color }}>
                      {aqiData.current.us_aqi}
                    </div>
                    <div className="detail-desc">
                      <strong>{getAQIDetails(aqiData.current.us_aqi).label}:</strong> {getAQIDetails(aqiData.current.us_aqi).desc}
                    </div>
                  </div>
                )}

                {/* UV Index Card */}
                <div className="detail-card">
                  <div className="detail-header">
                    <Sunrise className="detail-icon" />
                    <span>UV Index</span>
                  </div>
                  <div className="detail-value">{weatherData.daily.uv_index_max[0]}</div>
                  <div className="detail-desc">{getUVWarning(weatherData.daily.uv_index_max[0])}</div>
                </div>

                {/* Sunrise / Sunset Card */}
                <div className="detail-card">
                  <div className="detail-header">
                    <Sunset className="detail-icon" />
                    <span>Sun Cycle</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.95rem' }}>
                      <Sunrise size={14} style={{ color: '#f59e0b' }} />
                      <span>Rise: {formatTimeOnly(weatherData.daily.sunrise[0])}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.95rem', marginTop: '0.25rem' }}>
                      <Sunset size={14} style={{ color: '#ef4444' }} />
                      <span>Set: {formatTimeOnly(weatherData.daily.sunset[0])}</span>
                    </div>
                  </div>
                  <div className="detail-desc">Based on local time zone.</div>
                </div>

                {/* Pressure Card */}
                <div className="detail-card">
                  <div className="detail-header">
                    <Gauge className="detail-icon" />
                    <span>Barometer</span>
                  </div>
                  <div className="detail-value">{Math.round(weatherData.current.pressure_msl)} hPa</div>
                  <div className="detail-desc">Sea level atmospheric pressure.</div>
                </div>

                {/* Cloud Cover Card */}
                <div className="detail-card">
                  <div className="detail-header">
                    <Cloud className="detail-icon" />
                    <span>Cloud Cover</span>
                  </div>
                  <div className="detail-value">{weatherData.current.cloud_cover}%</div>
                  <div className="detail-desc">
                    {weatherData.current.cloud_cover <= 10 ? 'Mainly clear skies.' : 
                     weatherData.current.cloud_cover <= 50 ? 'Partly cloudy skies.' : 'Overcast conditions.'}
                  </div>
                </div>
              </section>

              {/* Weekly Forecast */}
              <section className="glass-card">
                <h3 className="section-title">
                  <Calendar size={18} />
                  7-Day Outlook
                </h3>
                <div className="weekly-forecast-list">
                  {weatherData.daily.time.map((dayTime, index) => {
                    const dayCode = weatherData.daily.weather_code[index];
                    const dayDetails = getWeatherDetails(dayCode, 1);
                    return (
                      <div className="weekly-row" key={index}>
                        <span className="weekly-day">{formatDay(dayTime)}</span>
                        <div className="weekly-icon-wrapper">
                          {React.createElement(dayDetails.icon, { className: 'weekly-icon' })}
                        </div>
                        <span className="weekly-desc">{dayDetails.description}</span>
                        <div className="weekly-temps">
                          <span className="temp-max">{formatTemp(weatherData.daily.temperature_2m_max[index])}</span>
                          <span className="temp-min">{formatTemp(weatherData.daily.temperature_2m_min[index])}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

            </div>

          </div>
        ) : (
          <div className="empty-card">
            <CloudSun className="empty-icon" />
            <h2 className="empty-title">Welcome to SkyFlow</h2>
            <p className="empty-desc">
              Explore real-time current weather metrics, 24-hour predictions, and complete 7-day outlooks for cities globally. Start searching above or use your local position.
            </p>
            <button type="button" className="empty-btn" onClick={handleUseCurrentLocation}>
              Use Current Location
            </button>
          </div>
        )}

        <footer className="app-footer">
          <p>© {new Date().getFullYear()} SkyFlow Weather. Powered by Open-Meteo API.</p>
          <p>Created with React and Vite</p>
        </footer>

      </div>
    </div>
  );
}

export default App;
