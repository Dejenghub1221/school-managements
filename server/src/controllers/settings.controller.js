import { SettingsModel } from '../models/settings.model.js';

export const SettingsController = {
  async getSettings(req, res, next) {
    try {
      const settings = await SettingsModel.getSettings();
      res.json(settings);
    } catch (err) { next(err); }
  },

  async updateSettings(req, res, next) {
    try {
      const settings = await SettingsModel.updateSettings(req.body || {});
      res.json(settings);
    } catch (err) { next(err); }
  }
};

export default SettingsController;

