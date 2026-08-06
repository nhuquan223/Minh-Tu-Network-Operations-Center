const { User } = require('./models');
const test = async () => {
  const users = await User.findAll({ attributes: { exclude: ['passwordHash'] }});
  console.log(users[0].toJSON());
}
test();
