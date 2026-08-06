const { User } = require('./models');
const test = async () => {
  const users = await User.findAll();
  console.log(JSON.stringify(users.map(u => u.toJSON()), null, 2));
}
test();
