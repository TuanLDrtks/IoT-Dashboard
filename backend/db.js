const mongoose = require('mongoose');

const uri = 'mongodb://localhost:27017/webiot';

mongoose.set('strictQuery', false);

mongoose.connect(uri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ Ket noi MongoDB thanh cong'))
.catch(err => {
  console.error('❌ Loi ket noi MongoDB:', err);
  process.exit(1);
});

module.exports = mongoose;
