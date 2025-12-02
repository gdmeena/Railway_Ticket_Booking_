const mongoose = require('mongoose')
require('dotenv').config()
const colors = require('colors')

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/rail1'

/**
 * Connect to MongoDB using Mongoose.
 * - Reads `MONGO_URI` from environment when available.
 * - Uses async/await and surfaces errors to caller.
 */
const connectDB = async () => {
    try {
        // Opt into recommended mongoose settings
        mongoose.set('strictQuery', false)

        await mongoose.connect(MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        })

        console.log('MongoDB connected'.bgGreen.white)
    } catch (error) {
        console.error('MongoDB connection error:'.red, error)
        // Re-throw so caller (app startup) can decide how to handle failures
        throw error
    }
}

// Connection lifecycle logging
mongoose.connection.on('connected', () => console.log('Mongoose default connection is open'.green))
mongoose.connection.on('error', err => console.error('Mongoose connection error:'.red, err))
mongoose.connection.on('disconnected', () => console.warn('Mongoose default connection is disconnected'.yellow))

// Graceful shutdown
const gracefulExit = async () => {
    try {
        await mongoose.connection.close(false)
        console.log('Mongoose connection closed through app termination'.cyan)
        process.exit(0)
    } catch (err) {
        console.error('Error during mongoose graceful shutdown:'.red, err)
        process.exit(1)
    }
}

process.on('SIGINT', gracefulExit)
process.on('SIGTERM', gracefulExit)

module.exports = connectDB