"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
function Log(prefix) {
    return function (target) {
        console.log(prefix, `class name:`, target.name);
        console.log(prefix, `prototype:`, target.prototype);
        // return class extends target {
        //   createdAt = new Date();
        //   constructor(...args: any[]) {
        //     super(...args);
        //     console.log(prefix, `instance created of`, target.name);
        //   }
        // };
    };
}
let A = class A {
    test() {
        console.log("A.test called");
    }
};
A = __decorate([
    Log("DEBUG")
], A);
// const a = new A();
// a.test();
