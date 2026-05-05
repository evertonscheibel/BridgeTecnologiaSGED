import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as chokidar from 'chokidar';
import * as path from 'path';
import * as fs from 'fs';
import { PdfSignerService } from './pdf-signer.service';

@Injectable()
export class FileScannerService implements OnModuleInit {
  private readonly logger = new Logger(FileScannerService.name);
  private watcher: chokidar.FSWatcher;

  constructor(
    private config: ConfigService,
    private pdfSigner: PdfSignerService,
  ) {}

  onModuleInit() {
    const watchPath = this.config.get<string>('INTEGRATION_DIR_PATH') || './integration/input';
    const signedPath = this.config.get<string>('SIGNED_DIR_PATH') || './integration/output';
    const processedPath = this.config.get<string>('PROCESSED_DIR_PATH') || './integration/processed';

    // Ensure directories exist
    [watchPath, signedPath, processedPath].forEach(dir => {
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    });

    this.logger.log(`Starting file scanner on: ${path.resolve(watchPath)}`);
    this.logger.log(`Signed files will be saved to: ${path.resolve(signedPath)}`);
    this.logger.log(`Original files will be moved to: ${path.resolve(processedPath)}`);

    this.watcher = chokidar.watch(watchPath, {
      ignored: /(^|[\/\\])\../, // ignore dotfiles
      persistent: true,
      awaitWriteFinish: {
        stabilityThreshold: 2000,
        pollInterval: 100,
      },
    });

    this.watcher.on('add', async (filePath) => {
      if (path.extname(filePath).toLowerCase() === '.pdf') {
        const fileName = path.basename(filePath);
        this.logger.log(`New PDF detected: ${fileName}`);
        
        try {
          const success = await this.pdfSigner.processFile(filePath, signedPath);
          
          if (success) {
            const destPath = path.join(processedPath, fileName);
            
            // Handle name collision in processed folder
            let finalDestPath = destPath;
            if (fs.existsSync(destPath)) {
              const timestamp = Date.now();
              const parsed = path.parse(fileName);
              finalDestPath = path.join(processedPath, `${parsed.name}_${timestamp}${parsed.ext}`);
            }

            fs.renameSync(filePath, finalDestPath);
            this.logger.log(`File ${fileName} moved to processed folder.`);
          }
        } catch (err) {
          this.logger.error(`Error processing ${filePath}: ${err.message}`);
        }
      }
    });
  }
}
