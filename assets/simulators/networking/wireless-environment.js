/* Shared, deterministic Wi-Fi scan model for Cybersharks Networking Labs. */
(() => {
  'use strict';
  const surroundings = [
    { ssid: 'DIRECT-4B-HP LaserJet', security: 'WPA2', band: '2.4 GHz', strength: 86 },
    { ssid: 'NETGEAR72', security: 'WPA2', band: '5 GHz', strength: 77 },
    { ssid: 'CenturyLink4821', security: 'WPA2', band: '2.4 GHz', strength: 72 },
    { ssid: 'School-Guest', security: 'Open', band: '2.4 GHz', strength: 65 },
    { ssid: 'ASUS_5G', security: 'WPA2', band: '5 GHz', strength: 61 },
    { ssid: 'TP-Link_6C20', security: 'WPA2', band: '2.4 GHz', strength: 54 },
    { ssid: 'HomeNetwork_EXT', security: 'WPA2', band: '2.4 GHz', strength: 44 },
    { ssid: 'Neighbor-WiFi', security: 'WPA3', band: '5 GHz', strength: 34 },
    { ssid: 'CoffeeShop-WiFi', security: 'Open', band: '2.4 GHz', strength: 28 },
    { ssid: 'Pixel-Hotspot', security: 'WPA2', band: '5 GHz', strength: 40, intermittent: true },
    { ssid: 'Office-IoT', security: 'WPA2', band: '2.4 GHz', strength: 50 }
  ];
  const profiles = {
    home: surroundings.slice(0, 8),
    school: surroundings,
    apartment: surroundings.concat([
      { ssid: 'NETGEAR72-Guest', security: 'WPA2', band: '2.4 GHz', strength: 43 },
      { ssid: 'Apartment_204', security: 'WPA2', band: '5 GHz', strength: 48 },
      { ssid: 'Apartment_205', security: 'WPA3', band: '5 GHz', strength: 31 },
      { ssid: 'DIRECT-7C-Printer', security: 'WPA2', band: '2.4 GHz', strength: 58 }
    ]),
    rural: surroundings.slice(0, 3)
  };
  function scan({ targetSSID, profile = 'home', count = 0 } = {}) {
    const background = profiles[profile] || profiles.home;
    const result = [
      { ssid: targetSSID, security: 'WPA2', band: '2.4 / 5 GHz', strength: 94, target: true },
      ...background.filter(item => !item.intermittent || count % 3 !== 1)
    ].map((item, i) => ({
      ...item,
      strength: Math.max(15, Math.min(100, item.strength + (((count * 7 + i * 3) % 11) - 5)))
    }));
    return result.sort((a, b) => b.strength - a.strength);
  }
  function bars(strength) {
    return strength >= 80 ? 4 : strength >= 60 ? 3 : strength >= 40 ? 2 : 1;
  }
  window.CybersharksWirelessEnvironment = Object.freeze({ scan, bars });
})();
