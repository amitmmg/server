const axios = require('axios');
const config = require('../config/boulevard.config');
const { generateAuthHeader } = require('../utils/boulevardAuth');

exports.createClient = async (input) => {
  const payload = {
    query: `
      mutation createClient($input: CreateClientInput!) {
        createClient(input: $input) {
          client {
            id
            name
            email
            mobilePhone
            createdAt
          }
        }
      }
    `,
    variables: { input }
  };

  const res = await axios.post(config.ENDPOINT, payload, {
    headers: {
      Authorization: generateAuthHeader(),
      'Content-Type': 'application/json'
    }
  });

  if (res.data.errors) {
    throw new Error('Boulevard client creation failed');
  }

  return res.data.data.createClient.client;
};
