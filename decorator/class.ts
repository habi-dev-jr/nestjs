/**
 * Decorator class
 * @param target constructor function của class, là class gốc (chưa bị sửa đổi)
 * @returns
 */
function DecoratorClass<T extends { new (...args: any[]): {} }>(target: T) {
  console.log("class name:", target.name);

  // Trả về class mở rộng — thay thế class gốc
  // Nếu không return thì không sửa lại class
  return class extends target {
    createdAt = new Date(); // tạo thêm thuộc tính createdAt vào class User
    constructor(...args: any[]) {
      super(...args);
      console.log("instance created of", target.name);
    }
  };
}

/**
 * Decorator class nhận parameter
 */
function DecoratorClassWithParameter(prefix: string) {
  return function <T extends { new (...args: any[]): {} }>(target: T) {
    console.log(prefix, "class name:", target.name);

    // Trả về class mở rộng — thay thế class gốc
    // Nếu không return thì không sửa lại class
    return class extends target {
      createdAt = new Date(); // tạo thêm thuộc tính createdAt vào class User
      constructor(...args: any[]) {
        super(...args);
        console.log(prefix, "instance created of", target.name);
      }
    };
  };
}

@DecoratorClass
class User {
  test() {
    console.log("[User] func test called");
  }
}

@DecoratorClassWithParameter("[DEBUG]")
class Product {
  test() {
    console.log("[Product] func test called");
  }
}

const user = new User();
user.test();
console.log(user);
