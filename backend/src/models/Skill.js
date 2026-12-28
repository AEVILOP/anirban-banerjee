import mongoose from 'mongoose'

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: [
        'languages',
        'presentation',
        'application',
        'data',
        'workflow',
        'deployment',
        'frontend',
        'backend',
        'databases',
        'foundations',
      ],
      required: true,
      default: 'application',
    },
    group: { type: String, default: '', trim: true },
    status: {
      type: String,
      enum: ['used', 'learning'],
      default: 'used',
    },
    context: { type: String, default: '', trim: true },
    accent: { type: String, default: '#171916', trim: true },
    logoKey: { type: String, default: '', trim: true },
    logoUrl: { type: String, default: '', trim: true },
    lightWell: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    visible: { type: Boolean, default: true },
  },
  { timestamps: true },
)

skillSchema.index({ category: 1, order: 1 })

export const Skill = mongoose.model('Skill', skillSchema)
