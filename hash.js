import bcrypt from 'bcrypt';

// Change '123456' to whatever password you want to use
const newPassword = 'hdstudios123'; 

const hash = await bcrypt.hash(newPassword, 10);
console.log('Your new hash:');
console.log(hash);