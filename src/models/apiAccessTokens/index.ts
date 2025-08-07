import mongoose, { Schema, Document } from 'mongoose';

export interface ApiAccessTokenDocument extends Document {
  token: string;
  userId: string;
  name: string;
  isActive: boolean;
  lastUsedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const apiAccessTokenSchema = new Schema<ApiAccessTokenDocument>(
  {
    token: {
      type: String,
      required: true,
      unique: true,
    },
    userId: {
      type: String,
      required: true,
      ref: 'User',
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      required: true,
    },
    lastUsedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (_doc, ret) {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

apiAccessTokenSchema.index({ token: 1 });
apiAccessTokenSchema.index({ userId: 1 });
apiAccessTokenSchema.index({ isActive: 1 });

export const ApiAccessTokenModel = mongoose.model<ApiAccessTokenDocument>('ApiAccessToken', apiAccessTokenSchema);