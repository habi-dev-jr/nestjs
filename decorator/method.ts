/**
 * Decorator method
 * @param target prototype của class, Là object chứa method (không phải instance)
 * @param key tên của method
 * @param descriptor = Object.getOwnPropertyDescriptor()
 * {
 *  value: Function,       // ← method gốc ở đây, dùng để thay đổi behavior nếu cần
 *  writable: boolean,     // có ghi đè được không
 *  enumerable: boolean,   // có xuất hiện khi for...in không
 *  configurable: boolean  // có xóa/sửa descriptor được không
 * }
 */
function DecoratorMethod(target: any, key: string, descriptor: PropertyDescriptor) {
  console.log(`Target`, Object.keys(target));
  
  const originalFunc = descriptor.value;

  // Thay đổi behavior của method bằng cách ghi đè descriptor.value
  descriptor.value = function (...args: any[]) {
    console.log(`→ calling func [${key}] with`, args);
    const result = originalFunc.apply(this, args);
    console.log(`← func [${key}] returned`, result);
    return result;
  };
}
/**
 * Decorator method nhận parameter
 */
function DecoratorMethodWithParams (prefix: string) {
  return function (target: any, key: string, descriptor: PropertyDescriptor) {
    console.log(prefix, `Object contains method [${key}]:`, target);
    const originalFunc = descriptor.value;
  
    // Thay đổi behavior của method bằng cách ghi đè descriptor.value
    descriptor.value = function (...args: any[]) {
      console.log(prefix, `→ calling func [${key}] with`, args);
      const result = originalFunc.apply(this, args);
      console.log(prefix, `← func [${key}] returned`, result);
      return result;
    };
  }
}


class Calculator {
  @DecoratorMethod
  add(a: number, b: number) {
    return a + b;
  }

  @DecoratorMethodWithParams("[DEBUG]")
  minus(a: number, b: number) {
    return a - b;
  }
}

new Calculator().add(2, 3);
