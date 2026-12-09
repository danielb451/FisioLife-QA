const { defineConfig } = require('@playwright/test');
const path = require('node:path');
require('dotenv').config({path:path.join(__dirname,'.env')});
const baseURL = process.env.QA_URL || 'http://localhost:4200';
const target = new URL(baseURL);
if (!['localhost','127.0.0.1','[::1]'].includes(target.hostname) || !['http:','https:'].includes(target.protocol)) throw new Error('Este paquete solo admite una instancia local QA.');
module.exports = defineConfig({
  testDir:'./tests', timeout:90000, expect:{timeout:12000}, workers:1, fullyParallel:false, retries:0,
  forbidOnly:!!process.env.CI, outputDir:'test-results/artifacts',
  reporter:[['list'],['html',{open:'never',outputFolder:'playwright-report'}],['junit',{outputFile:'test-results/junit.xml'}],['json',{outputFile:'test-results/results.json'}]],
  use:{baseURL, browserName:'chromium', headless:true, viewport:{width:1440,height:900}, screenshot:'only-on-failure', video:'retain-on-failure', trace:'retain-on-failure', launchOptions:{slowMo:Number(process.env.QA_SLOWMO || 0)}}
});
