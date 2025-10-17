/**
 * File Service - Save and manage markdown research files
 */

import fs from 'fs/promises';
import path from 'path';

export class FileService {
  private baseDir: string;

  constructor() {
    this.baseDir = path.join(process.cwd(), 'uploads', 'deep-research');
  }

  /**
   * Save markdown file
   */
  async saveMarkdownFile(
    userId: string,
    topic: string,
    markdown: string
  ): Promise<string> {
    const sanitizedTopic = this.sanitizeFilename(topic);
    const timestamp = Date.now();
    const filename = `${sanitizedTopic}_${timestamp}.md`;
    
    const userDir = path.join(this.baseDir, userId);
    await fs.mkdir(userDir, { recursive: true });
    
    const filePath = path.join(userDir, filename);
    await fs.writeFile(filePath, markdown, 'utf-8');
    
    console.log(`✅ Saved markdown file: ${filePath}`);
    
    // Return relative path for database
    return `deep-research/${userId}/${filename}`;
  }

  /**
   * Read markdown file
   */
  async readMarkdownFile(relativePath: string): Promise<string> {
    const fullPath = path.join(process.cwd(), 'uploads', relativePath);
    const content = await fs.readFile(fullPath, 'utf-8');
    return content;
  }

  /**
   * Delete markdown file
   */
  async deleteMarkdownFile(relativePath: string): Promise<void> {
    const fullPath = path.join(process.cwd(), 'uploads', relativePath);
    await fs.unlink(fullPath);
    console.log(`🗑️ Deleted file: ${fullPath}`);
  }

  /**
   * Convert markdown to plain text for display
   */
  markdownToPlainText(markdown: string): string {
    // Remove markdown syntax for user-friendly display
    let text = markdown;
    
    // Remove headers
    text = text.replace(/^#{1,6}\s+/gm, '');
    
    // Remove bold/italic
    text = text.replace(/\*\*(.+?)\*\*/g, '$1');
    text = text.replace(/\*(.+?)\*/g, '$1');
    
    // Remove links but keep text
    text = text.replace(/\[(.+?)\]\(.+?\)/g, '$1');
    
    // Remove code blocks
    text = text.replace(/```[\s\S]*?```/g, '');
    text = text.replace(/`(.+?)`/g, '$1');
    
    return text;
  }

  private sanitizeFilename(filename: string): string {
    return filename
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .substring(0, 50);
  }
}
