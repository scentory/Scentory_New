#!/usr/bin/env node
'use strict';
const fs = require('fs');
const file = process.argv[2] || 'perfumes.json';
const products = JSON.parse(fs.readFileSync(file, 'utf8'));
const errors = [];
const requiredProfile = ['schemaVersion','scope','character','occasions','climates','strength','projection','longevity','sweetness','freshness','warmth','officeSafety','heatSafety','versatility','evidence','reviewedAt','topPickEligible'];
const requiredDetails = ['verification','overview','notes','keyNotes','performance','projection','bestWear','comparison','sources','comparisonType','comparisonSources'];
if (!Array.isArray(products)) throw new Error('Catalogue must be a JSON array');
const ids = new Set();
for (const [i,p] of products.entries()) {
  const at = `products[${i}] (${p?.id || 'no-id'})`;
  if (!p || typeof p !== 'object') { errors.push(`${at}: not an object`); continue; }
  if (!p.id || ids.has(p.id)) errors.push(`${at}: missing or duplicate id`); ids.add(p.id);
  for (const k of ['name','recommendation']) if (typeof p[k] !== 'string' || !p[k].trim()) errors.push(`${at}: missing ${k}`);
  if (!Array.isArray(p.tags) || !p.tags.length || p.tags.some(x => typeof x !== 'string' || !x.trim())) errors.push(`${at}: tags must be a non-empty string array`);
  if (!p.sizes || typeof p.sizes !== 'object' || !Object.keys(p.sizes).length) errors.push(`${at}: sizes missing`);
  for (const k of requiredProfile) if (!(k in (p.profile || {})) || p.profile[k] === null || p.profile[k] === undefined) errors.push(`${at}: profile.${k} missing`);
  for (const k of requiredDetails) if (!(k in (p.details || {})) || p.details[k] === null || p.details[k] === undefined) errors.push(`${at}: details.${k} missing`);
  const n=p.details?.notes || {};
  if (!['top','heart','base'].every(k => Array.isArray(n[k]))) errors.push(`${at}: notes top/heart/base arrays required (empty only when unverified)`);
  for (const k of ['character','occasions','climates']) if (!Array.isArray(p.profile?.[k])) errors.push(`${at}: profile.${k} must be an array`);
  if (!['inspired-by-comparison','not-marketed-as-inspired-by','inspiration-not-verified'].includes(p.details?.comparisonType)) errors.push(`${at}: invalid details.comparisonType`);
  if (p.status === 'upcoming' && Object.values(p.sizes || {}).some(s => s.available !== false)) errors.push(`${at}: upcoming products must have all decant sizes unavailable`);
  if (p.status === 'out' && Object.values(p.sizes || {}).some(s => s.available !== false)) errors.push(`${at}: out-of-stock products must have all decant sizes unavailable`);
  for (const [size, rec] of Object.entries(p.sizes || {})) { const label = `${size.replace('ml',' ML')}`; if (p.prices && p.prices[label] !== undefined && p.prices[label] !== rec.price) errors.push(`${at}: prices.${label} does not match sizes.${size}.price`); }
  if (!Array.isArray(p.details?.comparisonSources)) errors.push(`${at}: details.comparisonSources must be an array`);
  if (p.details?.comparisonType === 'inspired-by-comparison' && !p.details.comparisonSources.length) errors.push(`${at}: inspired-by comparison requires evidence URLs`);
  if (!['inspired-by-comparison','not-marketed-as-inspired-by','inspiration-not-verified'].includes(p.details?.comparisonType)) errors.push(`${at}: invalid details.comparisonType`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`PASS: ${products.length} products satisfy Scentory V69 required metadata.`);
