import { PluginSettingTab, type SettingDefinitionItem, type Setting } from 'obsidian';
import { sponsorsSettingItems, proNoticeKind, renderProValueCard } from './license/github-obsidian';
import { PRO_UI } from './pro';
import type QueryPlugin from './main';
import { helloSettingItems } from './hello/settings';
export interface SavedQuery { name: string; path: string; expression: string }
export interface QuerySettings { saved: SavedQuery[] }
export const DEFAULT_SETTINGS: QuerySettings = { saved: [] };
export function normalizeSettings(value: unknown): QuerySettings {
	const s = value !== null && typeof value === 'object' ? (value as Partial<QuerySettings>).saved : [];
	if (!Array.isArray(s)) return { saved: [] };
	const seen = new Set<string>();
	const saved: SavedQuery[] = [];
	for (const q of s) {
		if (q === null || typeof q !== 'object') continue;
		const v = q as Partial<SavedQuery>;
		if (typeof v.name !== 'string' || typeof v.path !== 'string' || typeof v.expression !== 'string') continue;
		const name = v.name.trim();
		if (!name || seen.has(name)) continue;
		seen.add(name);
		saved.push({ name, path: v.path.trim(), expression: v.expression });
		if (saved.length >= 100) break;
	}
	return { saved };
}
export class QuerySettingTab extends PluginSettingTab {
	constructor(app: ConstructorParameters<typeof PluginSettingTab>[0], private owner: QueryPlugin) { super(app, owner); }
	getSettingDefinitions(): SettingDefinitionItem[] {
		// The product rows, then the "More from NoteMods" card (packages/hello).
		return [...this.productSettingDefinitions(), ...helloSettingItems()];
	}

	productSettingDefinitions(): SettingDefinitionItem[] {
		return [{ name: 'Pro catalog value', visible: () => !this.owner.pro || proNoticeKind(this.owner.pro) === 'pitch', render: (setting: Setting) => { setting.settingEl.empty(); renderProValueCard(setting.settingEl, { pluginId: 'jsonpath-vault-query', surface: 'settings', detail: PRO_UI.proSummary, proFeatures: ['Run saved JMESPath queries across up to 20 chosen vault JSON and JSONL files in one batch', 'Export complete query results directly to new CSV or Markdown report files at the vault root', 'Combine multi-file array and object results automatically with safe CSV and Markdown escaping'] }); } }, ...(this.owner.pro ? sponsorsSettingItems(this.owner.pro, PRO_UI) : []),
		{ name: 'Saved queries', desc: 'Save file and expression pairs in the query view. Up to 100 names are kept in local plugin settings.' }];
	}
}
