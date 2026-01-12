import fs from "fs";
import path from "path";
import { resolveBalanceConfig, ResolvedBalanceConfig } from "@slime-arena/shared";

function resolveDefaultConfigPath(): string {
    const candidates = [
        // В контейнере и при запуске из корня репо.
        path.resolve(process.cwd(), "config", "balance.json"),
        // При запуске через ts-node-dev из server/src/**
        path.resolve(__dirname, "..", "..", "..", "config", "balance.json"),
        // При запуске собранного кода из server/dist/server/src/**
        path.resolve(__dirname, "..", "..", "..", "..", "..", "config", "balance.json"),
    ];

    for (const candidate of candidates) {
        if (fs.existsSync(candidate)) return candidate;
    }

    return candidates[0];
}

const DEFAULT_CONFIG_PATH = resolveDefaultConfigPath();

export function loadBalanceConfig(configPath = DEFAULT_CONFIG_PATH): ResolvedBalanceConfig {
    const raw = fs.readFileSync(configPath, "utf-8");
    const data = JSON.parse(raw) as unknown;
    return resolveBalanceConfig(data);
}
