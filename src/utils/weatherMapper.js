import React from 'react';
import { 
  Sun, 
  Moon, 
  CloudSun, 
  CloudMoon, 
  Cloud, 
  CloudFog, 
  CloudDrizzle, 
  CloudRain, 
  Snowflake, 
  CloudLightning,
  Wind,
  Droplets,
  Thermometer,
  Eye,
  Gauge,
  SunDim
} from 'lucide-react';

export const getWeatherDetails = (code, isDay = 1) => {
  const isNight = isDay === 0;

  const weatherMap = {
    0: {
      description: 'Clear Sky',
      icon: isNight ? Moon : Sun,
      bgClass: isNight ? 'bg-night-clear' : 'bg-day-clear',
      themeColor: isNight ? '#0b132b' : '#3a86c8',
      gradient: isNight 
        ? 'linear-gradient(135deg, #0b132b 0%, #1c2541 100%)' 
        : 'linear-gradient(135deg, #4da0e6 0%, #2979ff 100%)',
    },
    1: {
      description: 'Mainly Clear',
      icon: isNight ? CloudMoon : CloudSun,
      bgClass: isNight ? 'bg-night-cloudy' : 'bg-day-cloudy',
      themeColor: isNight ? '#1c2541' : '#4a90e2',
      gradient: isNight 
        ? 'linear-gradient(135deg, #1c2541 0%, #3a506b 100%)' 
        : 'linear-gradient(135deg, #5caff3 0%, #3a86c8 100%)',
    },
    2: {
      description: 'Partly Cloudy',
      icon: isNight ? CloudMoon : CloudSun,
      bgClass: isNight ? 'bg-night-cloudy' : 'bg-day-cloudy',
      themeColor: isNight ? '#1c2541' : '#4a90e2',
      gradient: isNight 
        ? 'linear-gradient(135deg, #1c2541 0%, #3a506b 100%)' 
        : 'linear-gradient(135deg, #6bbdf4 0%, #4a90e2 100%)',
    },
    3: {
      description: 'Overcast',
      icon: Cloud,
      bgClass: 'bg-overcast',
      themeColor: '#5c6b73',
      gradient: 'linear-gradient(135deg, #7b8e99 0%, #4a5759 100%)',
    },
    45: {
      description: 'Foggy',
      icon: CloudFog,
      bgClass: 'bg-foggy',
      themeColor: '#8d99ae',
      gradient: 'linear-gradient(135deg, #a8dadc 0%, #457b9d 100%)',
    },
    48: {
      description: 'Depositing Rime Fog',
      icon: CloudFog,
      bgClass: 'bg-foggy',
      themeColor: '#8d99ae',
      gradient: 'linear-gradient(135deg, #a8dadc 0%, #457b9d 100%)',
    },
    51: {
      description: 'Light Drizzle',
      icon: CloudDrizzle,
      bgClass: 'bg-drizzle',
      themeColor: '#5fa8d3',
      gradient: 'linear-gradient(135deg, #81c3d7 0%, #62b6cb 100%)',
    },
    53: {
      description: 'Moderate Drizzle',
      icon: CloudDrizzle,
      bgClass: 'bg-drizzle',
      themeColor: '#5fa8d3',
      gradient: 'linear-gradient(135deg, #62b6cb 0%, #1b4965 100%)',
    },
    55: {
      description: 'Dense Drizzle',
      icon: CloudDrizzle,
      bgClass: 'bg-drizzle',
      themeColor: '#5fa8d3',
      gradient: 'linear-gradient(135deg, #62b6cb 0%, #1b4965 100%)',
    },
    56: {
      description: 'Light Freezing Drizzle',
      icon: Snowflake,
      bgClass: 'bg-snowy',
      themeColor: '#bde0fe',
      gradient: 'linear-gradient(135deg, #bde0fe 0%, #a2d2ff 100%)',
    },
    57: {
      description: 'Dense Freezing Drizzle',
      icon: Snowflake,
      bgClass: 'bg-snowy',
      themeColor: '#bde0fe',
      gradient: 'linear-gradient(135deg, #a2d2ff 0%, #70e000 100%)', // adjusted
    },
    61: {
      description: 'Slight Rain',
      icon: CloudRain,
      bgClass: 'bg-rainy',
      themeColor: '#3a86c8',
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    },
    63: {
      description: 'Moderate Rain',
      icon: CloudRain,
      bgClass: 'bg-rainy',
      themeColor: '#2b5c8f',
      gradient: 'linear-gradient(135deg, #2b5c8f 0%, #1b4965 100%)',
    },
    65: {
      description: 'Heavy Rain',
      icon: CloudRain,
      bgClass: 'bg-rainy',
      themeColor: '#1b4965',
      gradient: 'linear-gradient(135deg, #1b4965 0%, #0f2027 100%)',
    },
    66: {
      description: 'Light Freezing Rain',
      icon: Snowflake,
      bgClass: 'bg-snowy',
      themeColor: '#bde0fe',
      gradient: 'linear-gradient(135deg, #bde0fe 0%, #8ecae6 100%)',
    },
    67: {
      description: 'Heavy Freezing Rain',
      icon: Snowflake,
      bgClass: 'bg-snowy',
      themeColor: '#bde0fe',
      gradient: 'linear-gradient(135deg, #8ecae6 0%, #219ebc 100%)',
    },
    71: {
      description: 'Slight Snowfall',
      icon: Snowflake,
      bgClass: 'bg-snowy',
      themeColor: '#e0f2fe',
      gradient: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)',
    },
    73: {
      description: 'Moderate Snowfall',
      icon: Snowflake,
      bgClass: 'bg-snowy',
      themeColor: '#bae6fd',
      gradient: 'linear-gradient(135deg, #bae6fd 0%, #7dd3fc 100%)',
    },
    75: {
      description: 'Heavy Snowfall',
      icon: Snowflake,
      bgClass: 'bg-snowy',
      themeColor: '#38bdf8',
      gradient: 'linear-gradient(135deg, #7dd3fc 0%, #0284c7 100%)',
    },
    77: {
      description: 'Snow Grains',
      icon: Snowflake,
      bgClass: 'bg-snowy',
      themeColor: '#bae6fd',
      gradient: 'linear-gradient(135deg, #bae6fd 0%, #7dd3fc 100%)',
    },
    80: {
      description: 'Slight Rain Showers',
      icon: CloudRain,
      bgClass: 'bg-rainy',
      themeColor: '#4ea8de',
      gradient: 'linear-gradient(135deg, #5390d9 0%, #4ea8de 100%)',
    },
    81: {
      description: 'Moderate Rain Showers',
      icon: CloudRain,
      bgClass: 'bg-rainy',
      themeColor: '#560bad',
      gradient: 'linear-gradient(135deg, #48cae4 0%, #0077b6 100%)',
    },
    82: {
      description: 'Violent Rain Showers',
      icon: CloudRain,
      bgClass: 'bg-rainy',
      themeColor: '#03045e',
      gradient: 'linear-gradient(135deg, #0077b6 0%, #03045e 100%)',
    },
    85: {
      description: 'Slight Snow Showers',
      icon: Snowflake,
      bgClass: 'bg-snowy',
      themeColor: '#bae6fd',
      gradient: 'linear-gradient(135deg, #bae6fd 0%, #38bdf8 100%)',
    },
    86: {
      description: 'Heavy Snow Showers',
      icon: Snowflake,
      bgClass: 'bg-snowy',
      themeColor: '#0284c7',
      gradient: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
    },
    95: {
      description: 'Thunderstorm',
      icon: CloudLightning,
      bgClass: 'bg-stormy',
      themeColor: '#3d348b',
      gradient: 'linear-gradient(135deg, #3d348b 0%, #7678ed 100%)',
    },
    96: {
      description: 'Thunderstorm with Hail',
      icon: CloudLightning,
      bgClass: 'bg-stormy',
      themeColor: '#2b2d42',
      gradient: 'linear-gradient(135deg, #1d1e2c 0%, #3d348b 100%)',
    },
    99: {
      description: 'Heavy Thunderstorm with Hail',
      icon: CloudLightning,
      bgClass: 'bg-stormy',
      themeColor: '#1d1e2c',
      gradient: 'linear-gradient(135deg, #0f0f1a 0%, #1d1e2c 100%)',
    }
  };

  return weatherMap[code] || {
    description: 'Unknown Conditions',
    icon: isNight ? Moon : Sun,
    bgClass: isNight ? 'bg-night-clear' : 'bg-day-clear',
    themeColor: isNight ? '#0b132b' : '#3a86c8',
    gradient: isNight 
      ? 'linear-gradient(135deg, #0b132b 0%, #1c2541 100%)' 
      : 'linear-gradient(135deg, #4da0e6 0%, #2979ff 100%)',
  };
};

export const getAQIDetails = (aqi) => {
  if (aqi <= 50) {
    return { label: 'Good', color: '#10b981', desc: 'Air quality is satisfactory, and air pollution poses little or no risk.' };
  } else if (aqi <= 100) {
    return { label: 'Moderate', color: '#f59e0b', desc: 'Air quality is acceptable. However, there may be a risk for some people.' };
  } else if (aqi <= 150) {
    return { label: 'Unhealthy for Sensitive Groups', color: '#f97316', desc: 'Members of sensitive groups may experience health effects.' };
  } else if (aqi <= 200) {
    return { label: 'Unhealthy', color: '#ef4444', desc: 'Some members of the general public may experience health effects.' };
  } else if (aqi <= 300) {
    return { label: 'Very Unhealthy', color: '#8b5cf6', desc: 'Health alert: The risk of health effects is increased for everyone.' };
  } else {
    return { label: 'Hazardous', color: '#7f1d1d', desc: 'Health warning of emergency conditions: everyone is more likely to be affected.' };
  }
};
