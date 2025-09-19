import { Given, When, Then } from '@cucumber/cucumber';
import request, { Response } from 'supertest';
import { expect } from 'chai';
import app from '../../app';

let response: Response;

Given('the kiosk is running', function () {
  // app imported, nothing else needed
});

When('I scan a product with id {string} and name {string}', async function (id: string, name: string) {
  response = await request(app)
    .post('/kiosk/scan-product')
    .send({ id, name });
});

Then('the response should contain {string}', function (message: string) {
  if (typeof response.body === 'object' && Object.keys(response.body).length > 0) {
    expect(JSON.stringify(response.body)).to.include(message);
  } else {
    expect(response.text).to.include(message);
  }
});

When('I perform checkout', async function () {
  response = await request(app).post('/kiosk/checkout');
});

When('I request the kiosk status', async function () {
  response = await request(app).get('/kiosk/status');
});

Then('the response should have status {int}', function (statusCode: number) {
  expect(response.status).to.equal(statusCode);
});

Then('the response should contain {string}', function (message: string) {
  // Works for both text and JSON responses
  if (typeof response.body === 'object' && Object.keys(response.body).length > 0) {
    expect(JSON.stringify(response.body)).to.include(message);
  } else {
    expect(response.text).to.include(message);
  }
});
