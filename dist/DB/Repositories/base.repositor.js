import { isValidObjectId, } from "mongoose";
export default class BaseRepository {
    model;
    constructor(model) {
        this.model = model;
    }
    creatDocument(data) {
        return this.model.create(data);
    }
    findDocument(filter, options) {
        return this.model.find(filter, options);
    }
    findOneDocument(filter) {
        return this.model.findOne(filter);
    }
    findDocumentByID({ id, projection, }) {
        if (!isValidObjectId(id))
            throw new Error("ID Is Not Valid");
        return this.model.findById(id, projection);
    }
    //  saveUserDocument() {
    //    return this.model.save();
    //  }
    updateDocumentById(_id, data, options) {
        return this.model.findByIdAndUpdate(_id, data, options);
    }
    updateMany(filter, update, options) {
        return this.model.updateMany(filter, update, options);
    }
    findOneAndDeleteByFilter(filter, options) {
        return this.model.findOneAndDelete(filter, options);
    }
    findOneAndUpdate({ filter, data, options, }) {
        return this.model.findOneAndUpdate(filter, data, options);
    }
    find({ filter = {}, options = {}, } = {}) {
        const doc = this.model.find(filter);
        if (options.select) {
            doc.select(options.select);
        }
        if (options.sort) {
            doc.sort(options.sort);
        }
        if (options.populate) {
            doc.populate(options.populate);
        }
        if (options.skip !== undefined) {
            doc.skip(options.skip);
        }
        if (options.limit !== undefined) {
            doc.limit(options.limit);
        }
        if (options.lean) {
            doc.lean();
        }
        return doc.exec();
    }
    countDocument({ filter = {} } = {}) {
        return this.model.countDocuments(filter);
    }
}
