import CryptoJS from "crypto-js";

const SECRET_KEY = "exam_secret_key_123"; // keep same everywhere

// 🔐 Encrypt
export const encryptData = (data) => {
    if (!data) return null;

    console.log(data, "data>>>>>>")
    return CryptoJS.AES.encrypt(
        JSON.stringify(data),
        SECRET_KEY
    ).toString();
};

// 🔓 Decrypt
export const decryptData = (cipherText) => {
    if (!cipherText) return null;

    try {
        const bytes = CryptoJS.AES.decrypt(cipherText, SECRET_KEY);
        return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
    } catch (err) {
        console.error("Decryption failed", err);
        return null;
    }
};
