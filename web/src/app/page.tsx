"use client";

import { useMemo, useState } from "react";
import { CodeSnippet } from "@/components/CodeSnippet";
import { FormField } from "@/components/FormField";

export default function Home() {
  const [projectPath, setProjectPath] = useState(
    "C:\\\\Users\\\\Admin\\\\Desktop\\\\hytech-edge-apache",
  );
  const [phpVersion, setPhpVersion] = useState("8.2");
  const [dbHost, setDbHost] = useState("127.0.0.1");
  const [dbPort, setDbPort] = useState("3306");
  const [dbName, setDbName] = useState("mariyabd");
  const [dbUser, setDbUser] = useState("root");
  const [dbPassword, setDbPassword] = useState("super-secret-password");
  const [dbSocket, setDbSocket] = useState("");

  const normalizedPath = useMemo(() => {
    const trimmed = projectPath.trim();
    if (!trimmed) return "C:\\\\path\\\\to\\\\hytech-edge-apache";
    return trimmed;
  }, [projectPath]);

  const apacheConfig = useMemo(() => {
    const serverName = "hytech-edge.local";
    const documentRoot = `${normalizedPath}\\public`;
    return `<VirtualHost *:80>
    ServerName ${serverName}
    ServerAlias www.${serverName}

    DocumentRoot "${documentRoot}"

    <Directory "${documentRoot}">
        AllowOverride All
        Options Indexes FollowSymLinks Includes ExecCGI
        Require all granted
    </Directory>

    ErrorLog "logs/${serverName}-error.log"
    CustomLog "logs/${serverName}-access.log" combined

    # PHP-FPM handler
    <FilesMatch \\.php$>
        SetHandler "proxy:unix:/var/run/php/php${phpVersion}-fpm.sock|fcgi://localhost/"
    </FilesMatch>
</VirtualHost>`;
  }, [normalizedPath, phpVersion]);

  const phpConfig = useMemo(() => {
    const socketConfig = dbSocket
      ? `    'socket' => '${dbSocket}',\n`
      : "";

    return `<?php
declare(strict_types=1);

use PDO;

return [
    'driver' => 'mysql',
    'host' => '${dbHost}',
    'port' => '${dbPort}',
    'database' => '${dbName}',
    'username' => '${dbUser}',
    'password' => '${dbPassword}',
${socketConfig}    'charset' => 'utf8mb4',
    'collation' => 'utf8mb4_unicode_ci',
    'options' => [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_TIMEOUT => 5,
    ],
];
`;
  }, [dbHost, dbPort, dbName, dbUser, dbPassword, dbSocket]);

  const phpTestScript = useMemo(
    () => `<?php
declare(strict_types=1);

use PDO;
use PDOException;

require __DIR__ . "/../config/database.php";
$config = require __DIR__ . "/../config/database.php";

try {
    if (!is_array($config)) {
        throw new RuntimeException("Configuration file did not return an array.");
    }

    $hasSocket = !empty($config['socket']);

    $dsn = $hasSocket
        ? sprintf("mysql:unix_socket=%s;dbname=%s;charset=utf8mb4", $config['socket'], $config['database'])
        : sprintf(
            "mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4",
            $config['host'] ?? '127.0.0.1',
            $config['port'] ?? '3306',
            $config['database']
        );

    $pdo = new PDO($dsn, $config['username'], $config['password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);

    $statement = $pdo->query(sprintf("SHOW DATABASES LIKE '%s'", $config['database']));
    $found = $statement->fetchColumn();

    if ($found === false) {
        printf("MariaDB connection OK, but database '%s' is missing.\\n", $config['database']);
        exit(1);
    }

    echo "MariaDB connection successful.\\n";
} catch (PDOException $exception) {
    echo "Connection failed: " . $exception->getMessage() . "\\n";
    exit(1);
} catch (Throwable $exception) {
    echo "Configuration error: " . $exception->getMessage() . "\\n";
    exit(1);
}`,
    [],
  );

  const cliChecklist = useMemo(
    () => [
      `mkdir -p "${normalizedPath.replaceAll("\\\\", "/")}/public"`,
      `copy Apache/PHP files into "${normalizedPath}"`,
      `php -v   # ensure PHP ${phpVersion} installed`,
      `mysql -u ${dbUser} -p  # verify MariaDB credentials`,
      `php ${normalizedPath}\\scripts\\test-connection.php`,
    ],
    [normalizedPath, phpVersion, dbUser],
  );

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-14 px-6 pb-24 pt-16 font-sans text-zinc-900 dark:bg-black dark:text-zinc-100">
      <header className="space-y-6 rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 px-10 py-12 text-zinc-50 shadow-xl">
        <div className="inline-flex items-center gap-2 rounded-full bg-zinc-50/10 px-4 py-1 text-sm uppercase tracking-[0.3em] text-zinc-300">
          Hytech Edge Apache
        </div>
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
          Offline-ready Apache + PHP + MariaDB environment generator
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-zinc-200">
          Configure your local Windows development stack in seconds. Adjust the
          values below to generate Apache VirtualHost, PHP connection scripts,
          and MariaDB verification utilities tailored to your{" "}
          <code className="rounded bg-zinc-50/10 px-2 py-0.5">
            {normalizedPath}
          </code>{" "}
          project directory.
        </p>
      </header>

      <section className="grid gap-6 lg:grid-cols-2">
        <FormField
          label="Project path"
          description="Absolute Windows path for the Apache document root."
          input={
            <input
              type="text"
              value={projectPath}
              onChange={(event) => setProjectPath(event.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 shadow-inner focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:border-white/10 dark:bg-black/50 dark:text-zinc-50 dark:focus:border-white/30 dark:focus:ring-white/10"
              spellCheck={false}
            />
          }
        />

        <FormField
          label="PHP-FPM version"
          description="Matches your installed PHP FPM socket name."
          input={
            <input
              type="text"
              value={phpVersion}
              onChange={(event) => setPhpVersion(event.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 shadow-inner focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:border-white/10 dark:bg-black/50 dark:text-zinc-50 dark:focus:border-white/30 dark:focus:ring-white/10"
            />
          }
        />

        <FormField
          label="MariaDB host"
          description="Use 127.0.0.1 for a local service or replace with a LAN IP."
          input={
            <input
              type="text"
              value={dbHost}
              onChange={(event) => setDbHost(event.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 shadow-inner focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:border-white/10 dark:bg-black/50 dark:text-zinc-50 dark:focus:border-white/30 dark:focus:ring-white/10"
            />
          }
        />

        <FormField
          label="MariaDB port"
          input={
            <input
              type="text"
              value={dbPort}
              onChange={(event) => setDbPort(event.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 shadow-inner focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:border-white/10 dark:bg-black/50 dark:text-zinc-50 dark:focus:border-white/30 dark:focus:ring-white/10"
            />
          }
        />

        <FormField
          label="MariaDB database"
          input={
            <input
              type="text"
              value={dbName}
              onChange={(event) => setDbName(event.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 shadow-inner focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:border-white/10 dark:bg-black/50 dark:text-zinc-50 dark:focus:border-white/30 dark:focus:ring-white/10"
            />
          }
        />

        <FormField
          label="MariaDB username"
          input={
            <input
              type="text"
              value={dbUser}
              onChange={(event) => setDbUser(event.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 shadow-inner focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:border-white/10 dark:bg-black/50 dark:text-zinc-50 dark:focus:border-white/30 dark:focus:ring-white/10"
            />
          }
        />

        <FormField
          label="MariaDB password"
          input={
            <input
              type="password"
              value={dbPassword}
              onChange={(event) => setDbPassword(event.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 shadow-inner focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:border-white/10 dark:bg-black/50 dark:text-zinc-50 dark:focus:border-white/30 dark:focus:ring-white/10"
            />
          }
        />

        <FormField
          label="MariaDB socket (optional)"
          description="Required for offline UNIX socket connections. Leave blank to use host/port."
          input={
            <input
              type="text"
              value={dbSocket}
              onChange={(event) => setDbSocket(event.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 shadow-inner focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:border-white/10 dark:bg-black/50 dark:text-zinc-50 dark:focus:border-white/30 dark:focus:ring-white/10"
            />
          }
        />
      </section>

      <section className="grid gap-8">
        <CodeSnippet
          title="Apache VirtualHost"
          description="Drop into Apache's conf/vhosts/ directory and enable via httpd.conf Include."
          filename="conf/extra/httpd-hytech-edge.conf"
          language="apache"
          value={apacheConfig}
        />

        <CodeSnippet
          title="PHP database configuration"
          description="Place in config/database.php and require it from your application bootstrap."
          filename="config/database.php"
          language="php"
          value={phpConfig}
        />

        <CodeSnippet
          title="Connectivity self-check script"
          description="Run after Apache restart to confirm MariaDB credentials and offline accessibility."
          filename="scripts/test-connection.php"
          language="php"
          value={phpTestScript}
        />
      </section>

      <section className="rounded-3xl border border-zinc-200 bg-white/80 p-8 shadow-lg dark:border-white/10 dark:bg-black/40">
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
          Implementation checklist
        </h2>
        <p className="mt-3 max-w-3xl text-sm text-zinc-600 dark:text-zinc-300">
          Work through each command locally. Update{" "}
          <code className="rounded bg-zinc-100 px-2 py-0.5 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-100">
            hosts
          </code>{" "}
          with{" "}
          <code className="rounded bg-zinc-100 px-2 py-0.5 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-100">
            127.0.0.1 hytech-edge.local
          </code>{" "}
          to resolve the new domain inside Windows.
        </p>
        <ul className="mt-6 space-y-3 text-sm text-zinc-800 dark:text-zinc-200">
          {cliChecklist.map((command) => (
            <li
              key={command}
              className="flex items-start gap-3 rounded-2xl bg-zinc-100/80 px-4 py-3 font-mono text-xs uppercase tracking-wide text-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-200"
            >
              <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                Run
              </span>
              <span>{command}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
