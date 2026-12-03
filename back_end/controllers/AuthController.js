import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import Users from "../models/UserModel.js";
import { createAuthToken } from "../middleware/auth.js";

const scrypt = promisify(scryptCallback);

function publicUser(user) {
  const result = user.toObject();
  delete result.password_hash;
  return result;
}

async function hashPassword(password, salt = randomBytes(16).toString("hex")) {
  const hash = await scrypt(password, salt, 64);
  return `${salt}:${hash.toString("hex")}`;
}

export const register = async (req, res) => {
  const {
    password,
    user_type_id,
    first_name,
    middle_name,
    last_name,
    gender,
    birth_date,
    address,
    email,
    phone_number,
  } = req.body;
  if (typeof password !== "string" || password.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters long" });
  }

  const requestedUserTypeId = Number(user_type_id);
  if (![1, 2].includes(requestedUserTypeId)) {
    return res.status(400).json({ error: "Public registration is limited to clients and artists" });
  }

  try {
    const user = new Users({
      user_type_id: requestedUserTypeId,
      first_name,
      middle_name,
      last_name,
      gender,
      birth_date,
      address,
      email,
      phone_number,
      password_hash: await hashPassword(password),
    });
    await user.save();
    return res.status(201).json({
      user: publicUser(user),
      token: createAuthToken(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "An account with that email already exists" });
    }
    return res.status(400).json({ error: error.message });
  }
};

export const login = async (req, res) => {
  const { email, password, user_type_id } = req.body;
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const requestedUserTypeId = Number(user_type_id);
  if (![1, 2, 3].includes(requestedUserTypeId)) {
    return res.status(400).json({ error: "Choose Client, Artist, or Admin login" });
  }

  try {
    const user = await Users.findOne({
      email: email.trim().toLowerCase(),
      is_active: { $ne: false },
    }).select("+password_hash");
    if (!user?.password_hash) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const [salt, storedHash] = user.password_hash.split(":");
    const candidateHash = await scrypt(password, salt, 64);
    const expectedHash = Buffer.from(storedHash, "hex");
    if (
      expectedHash.length !== candidateHash.length ||
      !timingSafeEqual(expectedHash, candidateHash)
    ) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    if (Number(user.user_type_id) !== requestedUserTypeId) {
      return res.status(403).json({
        error: "This account is not registered for the selected login role",
      });
    }

    return res.status(200).json({
      user: publicUser(user),
      token: createAuthToken(user),
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
