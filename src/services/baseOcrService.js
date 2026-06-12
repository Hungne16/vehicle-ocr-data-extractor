export default class BaseOCRService {
  async readText() {
    throw new Error("readText(file) must be implemented");
  }
}
