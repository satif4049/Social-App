import dotenv from "dotenv";
dotenv.config({ path: [`.${process.env.NODE_ENV}.env`, ".env"] });
const envConfig = {
    port: process.env.PORT ?? 3000,
    database: {
        db_uri_local: process.env.DB_URI_LOCAL,
    },
    encryption: {
        key: process.env.ENCRYPTION_KEY ??
            `7f3a9c2e81d64b05f2a7e93c4d8b1a60e5f9472c3a1d8e6b9f0c5a27d4e8136b`,
        iV: process.env.IV_LENGTH ?? "16",
    },
    jwt: {
        user: {
            access_token_secrt: process.env.USER_ACCESS_TOKEN_SECRT,
            access_token_secrt_expires_in: process.env.USER_ACCESS_TOKEN_SECRT_EXPIRSE_IN,
            refresh_token_secrt: process.env.USER_REFRESH_TOKEN_SECRT,
            refresh_token_secrt_expires_in: process.env.USER_REFRESH_TOKEN_SECRT_EXPIRSE_IN,
        },
        admin: {
            access_token_secrt: process.env.ADMIN_ACCESS_TOKEN_SECRT,
            access_token_secrt_expires_in: process.env.ADMIN_ACCESS_TOKEN_SECRT_EXPIRSE_IN,
            refresh_token_secrt: process.env.ADMIN_REFRESH_TOKEN_SECRT,
            refresh_token_secrt_expires_in: process.env.ADMIN_REFRESH_TOKEN_SECRT_EXPIRSE_IN,
        },
    },
    gcp: {
        gcp_clint_id: process.env.GCP_CLIENT_ID ?? "",
    },
    redis: {
        url: process.env.REDIS_CLOUD_URL,
    },
    email: {
        user: process.env.EMAIL_USER,
        password: process.env.EMAIL_PASSWORD,
    },
    s3Bucket: {
        access_key_id: process.env.AWS_ACCESS_KEY_ID ?? "",
        access_secret_key: process.env.AWS_SECRET_ACCESS_KEY ?? "",
        bucketName: process.env.BUCKET_NAME ?? "",
        bucketRegion: process.env.AWS_REGION ?? "",
    },
};
export default envConfig;
