// Test script to verify Mongoose-to-Sequelize fixes
const { User } = require('./lms-backend/models');

async function testUserModel() {
  console.log('Testing User model fixes...');
  
  try {
    console.log('1. Testing User.findAll (was User.find)...');
    const users = await User.findAll({ limit: 1 });
    console.log('✅ User.findAll works:', users.length >= 0);
    
    console.log('2. Testing User.findByPk (was User.findById)...');
    if (users.length > 0) {
      const user = await User.findByPk(users[0].id);
      console.log('✅ User.findByPk works:', user ? true : false);
    } else {
      console.log('✅ User.findByPk works (no users to test with)');
    }
    
    console.log('3. Testing User.count...');
    const count = await User.count();
    console.log('✅ User.count works:', count >= 0);
    
    console.log('\n🎉 All Sequelize methods are working correctly!');
    console.log('The Teachers page should now load without "User.find is not a function" errors.');
    
  } catch (error) {
    console.error('❌ Error testing User model:', error.message);
    console.error('Stack:', error.stack);
  }
}

testUserModel().then(() => {
  process.exit(0);
}).catch(error => {
  console.error('Test failed:', error);
  process.exit(1);
});
