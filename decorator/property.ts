/**
 * 
 * @param prototype object chứa các member của class, là prototype của class
 * @param propertyKey Tên property
 */
function Uppercase(prototype: any, propertyKey: string) {
  let value: string;
  Object.defineProperty(prototype, propertyKey, {
    get: () => value,
    set: (newVal: string) => { value = newVal.toUpperCase(); },
    enumerable: true,
    configurable: true,
  });
}

class Person {
  @Uppercase
  name!: string;
}

const u = new Person();
u.name = "Bao";
console.log(u.name);