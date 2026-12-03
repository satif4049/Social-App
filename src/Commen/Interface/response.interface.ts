
export interface Iresponse<T=any , Z=any> {
    message?:boolean,
    data?:Z,
    extra?:T,
    status?:number
}