import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, 'Le prénom est requis'],
      trim: true
    },
    lastName: {
      type: String,
      required: [true, 'Le nom est requis'],
      trim: true
    },
    email: {
      type: String,
      required: [true, "L'email est requis"],
      unique: true,
      lowercase: true,
      trim: true
    },
    phone: {
      type: String,
      required: [true, 'Le numéro de téléphone est requis'],
      trim: true
    },
    passwordHash: {
      type: String,
      required: [true, 'Le mot de passe haché est requis']
    },
    role: {
      type: String,
      enum: ['merchant', 'admin'],
      default: 'merchant'
    },
    status: {
      type: String,
      enum: ['active', 'suspended'],
      default: 'active'
    }
  },
  {
    timestamps: true
  }
);

// DTO mapper method: never expose passwordHash
userSchema.methods.toDTO = function () {
  return {
    id: this._id.toString(),
    firstName: this.firstName,
    lastName: this.lastName,
    fullName: `${this.firstName} ${this.lastName}`.trim(),
    email: this.email,
    phone: this.phone,
    role: this.role,
    status: this.status,
    createdAt: this.createdAt
  };
};

export const User = mongoose.model('User', userSchema);
