let clients = [];

exports.add = (client) => {
  if (!clients.find(c => c.id === client.id)) {
    clients.unshift(client);
  }
};

exports.getAll = () => clients;
