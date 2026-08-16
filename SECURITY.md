# Security policy

Do not report vulnerabilities in public issues. Contact the repository owner privately with reproduction steps and potential impact.

Keep database, MinIO and administrative interfaces on private networks. The development Compose file binds service ports to localhost and must not be treated as a complete production deployment configuration.

Never commit document contents, biometric information, database dumps or real credentials. Production use requires a dedicated threat assessment, access review, encrypted backups and restore testing.
