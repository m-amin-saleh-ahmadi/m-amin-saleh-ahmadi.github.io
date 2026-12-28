import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {normalizeSearchText,tokenizeSearchText,scoreSearchDocument,searchDocuments,sanitizeSearchUrl} from "../assets/js/masa-search-core.mjs";
test("normalizes Arabic/Persian glyph variants and zero-width characters",()=>{assert.equal(normalizeSearchText("ي ك‌سیلاب"),"ی ک سیلاب");});
test("finds bilingual engineering synonyms",()=>{const docs=[{title:"Flood risk assessment",kind:"page",content:"hydrology vulnerability"}];assert.ok(searchDocuments("سیلاب",docs).length);});
test("ranks title matches above body-only matches",()=>{const docs=[{title:"Coating inspection",content:""},{title:"General",content:"coating inspection"}];const hits=searchDocuments("coating inspection",docs);assert.equal(hits[0].title,"Coating inspection");});
test("supports fuzzy single-character errors",()=>{assert.ok(scoreSearchDocument("hydrolgy",{title:"Hydrology modelling",kind:"page"})>0);});
test("returns no match for unrelated terms",()=>{assert.equal(searchDocuments("quantum pastry",[{title:"Flood mapping"}]).length,0);});
test("tokenizes Persian and Latin terms",()=>{assert.deepEqual(tokenizeSearchText("تحلیل GIS"),["تحلیل","gis"]);});

test("rejects script, data and credential-bearing search result URLs",()=>{assert.equal(sanitizeSearchUrl("javascript:alert(1)"),"");assert.equal(sanitizeSearchUrl("data:text/html,hi"),"");assert.equal(sanitizeSearchUrl("https://user:pass@example.org"),"");});
test("allows safe HTTPS and resolves relative links against the site origin",()=>{assert.equal(sanitizeSearchUrl("https://example.org/a"),"https://example.org/a");assert.equal(sanitizeSearchUrl("/agent/"),"https://m-amin-saleh-ahmadi.github.io/agent/");});

const skillRegistry = JSON.parse(await readFile(new URL("../data/agent-skills.json", import.meta.url), "utf8"));
test("finds versioned domain skills through the shared search core",()=>{const docs=skillRegistry.skills.map(s=>({title:s.title,kind:"skill",content:[s.intents,s.required_inputs,s.deliverables,s.verification].flat().join(" "),tags:[s.id,s.owner]}));const hits=searchDocuments("coating inspection",docs);assert.ok(hits.some(x=>x.title.includes("Coatings")));});
