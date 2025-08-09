import mongoose from "mongoose";
const MONGO_URI = process.env.MONGOODB_URI!;

if (!MONGO_URI) {
  throw new Error(
    "Please define the Mongodb envirment  variable inside .env.local"
  );
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function DataBaseConnect() {
  if (cached.conn) {
    return cached.conn;
  }
  if (!cached.conn) {
    const opts = {
      bufferCommands: false,
    };
    cached.promise = mongoose.connect(MONGO_URI, opts).then((mongoose) => {
      return mongoose;
    });
  }
  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }
  return cached.conn;
}

export default DataBaseConnect;
