import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 10;

/**
 * Adds a hashed `password` field to a schema.
 * - The password is hashed automatically before saving.
 * - It is never returned in queries (select: false) or in JSON responses.
 */
export function passwordPlugin(schema) {
  schema.add({ password: { type: String, required: true, select: false } });

  schema.pre('save', async function hashPassword() {
    if (!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
  });

  schema.methods.comparePassword = function comparePassword(plain) {
    return bcrypt.compare(plain, this.password);
  };

  schema.set('toJSON', {
    transform: (_doc, ret) => {
      delete ret.password;
      delete ret.__v;
      return ret;
    },
  });
}
