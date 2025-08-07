import mongoose, { Schema, Document } from 'mongoose';
import { QuoteRequestData } from '../../types';

export interface QuoteRequestDocument extends Omit<QuoteRequestData, 'id'>, Document {
  status: 'pending' | 'reviewed' | 'quoted' | 'accepted' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}

const quoteRequestSchema = new Schema<QuoteRequestDocument>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    companyName: {
      type: String,
      trim: true,
    },
    equipmentType: {
      type: String,
      required: true,
      enum: ['CNC Machines', 'Stamping Presses', 'Production Line', 'Heavy Machinery', 'Complete Plant Move', 'Other'],
    },
    pickupAddress: {
      type: String,
      required: true,
      trim: true,
    },
    deliveryAddress: {
      type: String,
      required: true,
      trim: true,
    },
    machineryWeight: {
      type: Number,
      min: 0,
    },
    machineryDimensions: {
      length: {
        type: Number,
        min: 0,
      },
      width: {
        type: Number,
        min: 0,
      },
      height: {
        type: Number,
        min: 0,
      },
    },
    preferredDate: {
      type: Date,
    },
    additionalNotes: {
      type: String,
      trim: true,
    },
    urgency: {
      type: String,
      enum: ['low', 'medium', 'high'],
      required: true,
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'quoted', 'accepted', 'rejected'],
      default: 'pending',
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

export const QuoteRequestModel = mongoose.model<QuoteRequestDocument>('QuoteRequest', quoteRequestSchema);