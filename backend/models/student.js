module.exports = (sequelize, DataTypes) => {
  const Student = sequelize.define('Student', {
    name: DataTypes.STRING,
    email: {
      type: DataTypes.STRING,
      unique: true
    },
    phone: {
      type: DataTypes.STRING,
      unique: true
    },
    password: DataTypes.STRING
  },{
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'

  });

  return Student;
};


