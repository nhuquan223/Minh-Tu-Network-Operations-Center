const { User } = require('./models');
const test = async () => {
  const user = await User.findByPk(3); // Lê Văn Nam
  console.log("Before:", user.isActive);
  user.isActive = !user.isActive;
  await user.save();
  console.log("After:", user.isActive);
  
  const user2 = await User.findByPk(3);
  console.log("DB After:", user2.isActive);
  
  // reset it
  user2.isActive = true;
  await user2.save();
}
test();
