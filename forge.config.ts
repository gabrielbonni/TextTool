import type { ForgeConfig } from '@electron-forge/shared-types';
import { MakerSquirrel } from '@electron-forge/maker-squirrel';
import { MakerZIP } from '@electron-forge/maker-zip';
import { MakerDeb } from '@electron-forge/maker-deb';
import { MakerRpm } from '@electron-forge/maker-rpm';
import { MakerDMG } from '@electron-forge/maker-dmg';
import { VitePlugin } from '@electron-forge/plugin-vite';
import { FusesPlugin } from '@electron-forge/plugin-fuses';
import { FuseV1Options, FuseVersion } from '@electron/fuses';

import path from 'node:path';

const config: ForgeConfig = {
  packagerConfig: {
    asar: true,
    appBundleId: 'com.gabrielb.texttool',
    icon: path.join(process.cwd(), 'assets', 'icon'),
    extraResource: ['./assets', './resources/swift', './resources/windows'],
    extendInfo: {
      "LSUIElement": "1",
      NSAppleEventsUsageDescription: 'O TextTool precisa controlar o System Events para colar texto automaticamente.',
      NSAccessibilityUsageDescription: 'O TextTool precisa de acessibilidade para copiar o texto selecionado.',
    },
  },
  rebuildConfig: {},
  makers: [
    new MakerSquirrel({
      setupIcon: path.join(process.cwd(), 'assets', 'icon.ico'),
      authors: 'Gabriel Bonni',
      description: 'TextTool - Melhorador de Texto com IA',
      iconUrl: 'https://raw.githubusercontent.com/gabrielbonni/TextTool/main/assets/icon.ico',
    }),
    new MakerZIP({}, ['darwin']),
    new MakerDMG({
      icon: path.join(process.cwd(), 'assets', 'icon.icns'),
      format: 'ULFO'
    }),
    new MakerRpm({}),
    new MakerDeb({}),
  ],
  plugins: [
    new VitePlugin({
      build: [
        {
          entry: 'src/main.ts',
          config: 'vite.main.config.ts',
          target: 'main',
        },
        {
          entry: 'src/preload.ts',
          config: 'vite.preload.config.ts',
          target: 'preload',
        },
      ],
      renderer: [
        {
          name: 'main_window',
          config: 'vite.renderer.config.ts',
        },
      ],
    }),
    new FusesPlugin({
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      [FuseV1Options.EnableCookieEncryption]: true,
      [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
    }),
  ],
};

export default config;
