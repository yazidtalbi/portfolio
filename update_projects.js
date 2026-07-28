const fs = require('fs');
const data = JSON.parse(fs.readFileSync('src/data/projects.json', 'utf8'));

const order = ['afus', 'onseek', 'vf', 'zemium', 'pvenergy', 'selenitis'];
const flagship = [];
const archive = [];

data.forEach(p => {
  const idx = order.indexOf(p.id);
  if (idx !== -1) {
    flagship[idx] = p;
  } else {
    archive.push(p);
  }
});

// Update numerals for flagship
const numerals = ['١', '٢', '٣', '٤', '٥', '٦'];
flagship.forEach((p, i) => p.numeral = numerals[i]);

const shortCats = {
  'afus': 'Marketplace · Product design',
  'onseek': 'AI-native product · Strategy',
  'vf': 'Product redesign · Design system',
  'zemium': 'Brand · Digital experience',
  'pvenergy': 'B2B platform · Web design',
  'selenitis': 'Brand · E-commerce'
};

const hoverDescs = {
  'afus': 'Marketplace for Moroccan artisans',
  'onseek': 'AI-powered marketplace connecting buyers and sellers',
  'vf': 'Platform connecting a global network of football fans',
  'zemium': 'Specialized SAP recruitment firm connecting businesses worldwide',
  'pvenergy': 'Belgian provider specializing in solar panels and green energy',
  'selenitis': 'Moroccan luxury brand crafting lampshades and pendant lights'
};

const hoverTags = {
  'afus': 'Product strategy · UX/UI · 2025',
  'onseek': 'Brand Identity · UI/UX · 2025',
  'vf': 'Redesign · Design System · 2024',
  'zemium': 'Branding · Web Design · 2024',
  'pvenergy': 'Branding · Landing Page · 2022',
  'selenitis': 'Branding · Social Media · 2023'
};

flagship.forEach(p => {
  p.shortCategory = shortCats[p.id];
  p.hoverDesc = hoverDescs[p.id] || p.description.split('.')[0];
  p.hoverTags = hoverTags[p.id] || p.services;
});

const updated = [...flagship, ...archive];
fs.writeFileSync('src/data/projects.json', JSON.stringify(updated, null, 2));
