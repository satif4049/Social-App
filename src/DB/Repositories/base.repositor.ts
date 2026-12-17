 import mongoose, {
   isValidObjectId,
   Model,
   MongooseUpdateQueryOptions,
   PopulateOptions,
   ProjectionType,
   QueryFilter,
   QueryOptions,
   SortOrder,
   Types,
   UpdateQuery,
  
 } from "mongoose";
 interface IFindOptions<T> {
   select?: ProjectionType<T>;
   sort?: Record<string, SortOrder>;
   populate?: PopulateOptions | (string | PopulateOptions)[];
   skip?: number;
   limit?: number;
   lean?: boolean;
 }
 export default abstract class BaseRepository<TDocumnt> {
   constructor(protected model: Model<TDocumnt>) {}
   creatDocument(data: Partial<TDocumnt>) {
     return this.model.create(data);
   }
   findDocument(
     filter?: QueryFilter<TDocumnt>,
     options?: QueryOptions<TDocumnt>,
   ) {
     return this.model.find(filter, options);
   }
   findOneDocument(filter: QueryFilter<TDocumnt>) {
     return this.model.findOne(filter);
   }

   findDocumentByID({
     id,
     projection,
   }: {
     id: Types.ObjectId;
     projection?: ProjectionType<TDocumnt> | null | undefined;
   }) {
     if (!isValidObjectId(id)) throw new Error("ID Is Not Valid");
     return this.model.findById(id, projection);
   }
   //  saveUserDocument() {
   //    return this.model.save();
   //  }
   updateDocumentById(
     _id: Types.ObjectId,
     data?: UpdateQuery<TDocumnt>,
     options?: QueryOptions<TDocumnt>,
   ) {
     return this.model.findByIdAndUpdate(_id, data, options);
   }

   updateMany(
     filter: QueryFilter<TDocumnt>,
     update: UpdateQuery<TDocumnt>,
     options?: MongooseUpdateQueryOptions<TDocumnt>,
   ) {
     return this.model.updateMany(filter, update, options);
   }
   findOneAndDeleteByFilter(
     filter: QueryFilter<TDocumnt>,
     options?: QueryOptions<TDocumnt>,
   ) {
     return this.model.findOneAndDelete(filter, options);
   }

   findOneAndUpdate({
     filter,
     data,
     options,
   }: {
     filter: QueryFilter<TDocumnt>;
     data?: UpdateQuery<TDocumnt>;
     options?: QueryOptions<TDocumnt>;
   }) {
     return this.model.findOneAndUpdate(filter, data, options);
   }
   find({
     filter = {},
     options = {},
   }: {
     filter?: QueryFilter<TDocumnt>;
     options?: IFindOptions<TDocumnt>;
   } = {}) {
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
   deleteDEcument(filter: QueryFilter<TDocumnt>) {
     return this.model.deleteOne(filter);
   }
 }


 